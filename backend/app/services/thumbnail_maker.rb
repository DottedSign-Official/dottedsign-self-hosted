class ThumbnailMaker < ServiceCaller
  include CommandExecute
  THUMB_MAX_WIDTH  = 175
  THUMB_MAX_HEIGHT = 175
  CONVERT_CMD = "convert -o %{output_filename} %{input_file} %{output_path}".freeze
  FIRST_PAGE_CMD = "merge -o %{output_file} %{input_file} pages=1".freeze

  attr_reader :working_dir, :service_file

  def initialize(file_id)
    @file_id = file_id
  end

  def call
    obtain_service_file
    source_path = download_processed_file
    thumbnail_path = make_thumbnail_with_fallback(source_path)
    @result = compress_png!(thumbnail_path)
  end

  private

  def obtain_service_file
    @service_file = ServiceFile.find_by_id(@file_id)
    raise ServiceError.new(:file_not_found) if @service_file.nil?
    raise ServiceError.new(:file_not_ready) if @service_file.uploaded_at.nil? || !@service_file.file.attached?
  end

  def download_processed_file
    @working_dir = Settings.working_dir_for(@service_file, create_dir: true)
    downloaded_path = File.join(@working_dir, "source.pdf")
    @service_file.download_to_local(downloaded_path)
    downloaded_path
  end

  def make_thumbnail_with_fallback(file_path)
    password = thumbnail_password
    return make_thumbnail(file_path) if password.blank?
    return make_thumbnail(file_path) unless encrypted?(file_path)

    decrypted_path = decrypt_pdf(file_path, password)
    make_thumbnail(decrypted_path)
  end

  def make_thumbnail(file_path)
    output_filename = 'thumbnail'
    run_convert!(first_page_pdf(file_path), output_filename)
    first_png = first_thumbnail_png(output_filename)
    raise ServiceError.new(:thumbnail_failed) if first_png.blank?
    first_png
  end

  # kmpdf merge reports failure without "error", which CommandResult reads as success
  def first_page_pdf(file_path)
    first_page_path = File.join(@working_dir, 'first_page.pdf')
    execute_system_cmd(:kmpdf, FIRST_PAGE_CMD % { output_file: first_page_path, input_file: file_path })
    File.exist?(first_page_path) ? first_page_path : file_path
  end

  def compress_png!(path)
    MiniMagick::Tool::Mogrify.new do |mogrify|
      mogrify.resize "#{THUMB_MAX_WIDTH}x#{THUMB_MAX_HEIGHT}>"
      mogrify.strip
      mogrify.colors 256
      mogrify.define "png:compression-level=9"
      mogrify.define "png:compression-filter=5"
      mogrify.define "png:compression-strategy=1"
      mogrify << path
    end
    path
  end

  def run_convert!(input_path, output_filename)
    convert_cmd = CONVERT_CMD % {
      output_filename: output_filename,
      input_file: input_path,
      output_path: @working_dir
    }
    convert_result = execute_system_cmd(:kmpdf, convert_cmd)

    raise ServiceError.new(:thumbnail_failed) if convert_result.failed?
  end

  def decrypt_pdf(input_path, password)
    decrypted_path = File.join(@working_dir, 'source_decrypted.pdf')
    Document::PdfDecryptor.decrypt(
      input: input_path,
      output: decrypted_path,
      password: password
    )

    decrypted_path
  end

  def thumbnail_password
    setting = @service_file.storable&.setting
    return nil unless setting&.respond_to?(:completion_password)

    setting.completion_password
  end

  def encrypted?(file_path)
    Document::PdfEncryptionChecker.encrypted?(input: file_path)
  end

  def first_thumbnail_png(output_filename)
    img_prefix = File.join(Rails.root, @working_dir, output_filename)
    Dir.glob("#{img_prefix}*.png")
       .sort_by { |img| thumbnail_index(img, img_prefix) }
       .first
  end

  def thumbnail_index(img, img_prefix)
    index = img.sub(img_prefix, '').scan(/\d+/)[0]
    index ? index.to_i : 0
  end


end
