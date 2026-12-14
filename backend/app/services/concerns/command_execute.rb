require 'open3'
require 'shellwords'

module CommandExecute
  class CommandTimeoutError < StandardError; end

  # string result of a command, carrying the per-program success verdict so
  # callers just check success?/failed? instead of grepping the output text;
  # reads as stdout on success and stderr on failure (falling back to the
  # other stream when the preferred one is empty)
  class CommandResult < String
    def initialize(program_name, stdout, stderr, exit_code)
      checker = COMMAND_STATUS_MAP.fetch(program_name, Commands::ExitStatusCommand)
      @success = checker.success?(exit_code, stdout, stderr)
      primary, fallback = @success ? [stdout, stderr] : [stderr, stdout]
      super(primary.present? ? primary : fallback)
    end

    def success?
      @success
    end

    def failed?
      !@success
    end

    def command_success?(failed_regex: /error/)
      blank? || !failed_regex.match?(self) || include?('Done')
    end

    def command_failed?(failed_regex: /error/)
      present? && failed_regex.match?(self) && exclude?('Done')
    end
  end

  ALLOW_COMMAND_MAP = {
    kmpdf: Settings.pdf_tool_path,
    qpdf: 'qpdf',
    ffmpeg: 'ffmpeg',
    psig: Settings.digital_signature.psig.path
  }.freeze

  # programs absent here get the POSIX default (ExitStatusCommand). That is
  # exact for psig: 0 = success, 2 = usage error (picocli ParameterException),
  # 1 = any runtime failure (signing, password, certificate, IO, TSP)
  COMMAND_STATUS_MAP = {
    qpdf: Commands::QpdfCommand,
    kmpdf: Commands::OutputBasedCommand.new(/error/)
  }.freeze

  COMMAND_TIMEOUT = 120
  TERM_GRACE_PERIOD = 5

  # passwords ride in argv (qpdf --password= / --encrypt, psig --pdf-password /
  # --key-store-password) and production logs at :info, so anything logged or
  # raised with the raw arg_string must be masked first
  SENSITIVE_FLAG_REGEX = /(--(?:pdf-|key-store-)?password[= ])\S+/i
  QPDF_ENCRYPT_REGEX = /(--encrypt)\s+\S+\s+\S+/

  def mask_sensitive_args(arg_string)
    arg_string.gsub(SENSITIVE_FLAG_REGEX, '\1[FILTERED]')
              .gsub(QPDF_ENCRYPT_REGEX, '\1 [FILTERED] [FILTERED]')
  end

  def execute_system_cmd(program_name, arg_string)
    # validate command starts with allowed command
    program = ALLOW_COMMAND_MAP[program_name]
    unless program.present?
      raise ServiceError.new(:command_execute_failed,
                             error_message: "Not allow command #{program_name}")
    end

    args = Shellwords.shellsplit(arg_string)

    # run program and args separately (no shell) to avoid shell injection
    Rails.logger.info("[#{Time.zone.now}] execute cmd: #{program} #{mask_sensitive_args(arg_string)}")
    stdout, stderr, status = capture_with_timeout(program, args)
    Rails.logger.info("[#{Time.zone.now}] stdout: #{stdout}")
    Rails.logger.info("[#{Time.zone.now}] stderr: #{stderr}")

    result = CommandResult.new(program_name, encode_output(stdout), encode_output(stderr), status.exitstatus)
    Rails.logger.info("[#{Time.zone.now}] execute cmd done (#{status}): #{result}")
    result
  end

  private

  def encode_output(text)
    text.encode('UTF-8', invalid: :replace, undef: :replace).chomp
  end

  # both streams are drained by dedicated threads so a full pipe buffer
  # (> 64KB output) can never deadlock the child process
  def capture_with_timeout(program, args)
    stdin = stdout = stderr = wait_thr = nil
    readers = []
    stdin, stdout, stderr, wait_thr = Open3.popen3(program, *args, pgroup: true)
    stdin.close

    out_reader = Thread.new { stdout.read }
    readers << out_reader
    err_reader = Thread.new { stderr.read }
    readers << err_reader

    unless wait_thr.join(COMMAND_TIMEOUT)
      kill_process_group(wait_thr)
      raise CommandTimeoutError, "#{program} timed out after #{COMMAND_TIMEOUT} seconds"
    end

    [out_reader.value, err_reader.value, wait_thr.value]
  ensure
    abandon_readers(*readers)
    [stdin, stdout, stderr].compact.each { |io| io.close unless io.closed? }
  end

  # readers may still be blocked in read; silence, stop, and join them before
  # capture_with_timeout's ensure closes their pipes
  def abandon_readers(*readers)
    readers.each do |reader|
      reader.report_on_exception = false
      reader.kill if reader.alive?
    end
    readers.each(&:join)
  end

  # TERM the command, escalating to KILL if it outlives the grace period.
  # Every allowlisted program is a single process (psig.sh execs java), so the
  # leader exiting is the group exiting; signalling the whole group is kept
  # only as cheap insurance against a wrapper script that forgets to exec.
  # A program that daemonizes descendants must handle that in its own wrapper
  def kill_process_group(wait_thr)
    Process.kill('TERM', -wait_thr.pid)
    return if wait_thr.join(TERM_GRACE_PERIOD)

    Process.kill('KILL', -wait_thr.pid)
    wait_thr.join(TERM_GRACE_PERIOD)
  rescue Errno::ESRCH
    # process group already exited between the timeout and the kill
  end
end
