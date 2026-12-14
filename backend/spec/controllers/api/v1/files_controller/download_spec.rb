require 'rails_helper'

RSpec.describe Api::V1::FilesController, type: :request do
  include_context 'rpdoc'

  before(:each) do |example|
    example.metadata[:rpdoc_action_key] = 'download'
    example.metadata[:rpdoc_action_name] = 'download file'
    example.metadata[:rpdoc_example_folders] = ['v1', 'files']

    @member = mock_member(:member_me, skip_auth: example.metadata[:skip_auth])
    @file = FactoryBot.create(:uploaded_file, storable: @member, label: 'avatar')
    @path = "/api/v1/files/download/#{@file.download_code}"
    mock_download
  end

  describe '#download' do
    before(:each) do
      @params = {attach_type: 'file'}
    end

    it 'should return 200 if download success', rpdoc_example_key: 200, rpdoc_example_name: 'download file success' do
      get "#{@path}?#{URI.encode_www_form(@params)}"
      expect(response).to have_http_status(200)
    end

    it 'should get same service_file id as file id', rpdoc_skip: true do
      get "#{@path}?#{URI.encode_www_form(@params)}"
      expect(assigns(:service_file)).to eq(@file)
    end

    it 'should return 404038 when an upload code is used to download', rpdoc_skip: true do
      get "/api/v1/files/download/#{@file.upload_code}?#{URI.encode_www_form(@params)}"
      expect(response).to have_http_status(404)
      expect(json['error_code']).to eq(404038)
    end

    it 'should return 404038 when a legacy code without purpose is used to download', rpdoc_skip: true do
      code = Base64.urlsafe_encode64(JWT.encode({ service_file_id: @file.id }, Secrets.jwt.secret, Secrets.jwt.encode_algorithm))
      get "/api/v1/files/download/#{code}?#{URI.encode_www_form(@params)}"
      expect(response).to have_http_status(404)
      expect(json['error_code']).to eq(404038)
    end

    it 'should return 404038 if file not found', rpdoc_example_key: 404038, rpdoc_example_name: 'download file failed (file not found)' do
      @path = "/api/v1/files/download/fake_code"
      get "#{@path}?#{URI.encode_www_form(@params)}"
      expect(response).to have_http_status(404)
      expect(json['error_code']).to eq(404038)
      expect(json['error_key']).to eq('file_not_found')
    end

    %w[destroy delete_file exit!].each do |attach_type|
      it "should return 400417 and keep the file if attach_type is #{attach_type}", rpdoc_skip: true do
        @params[:attach_type] = attach_type
        get "#{@path}?#{URI.encode_www_form(@params)}"
        expect(response).to have_http_status(400)
        expect(json['error_key']).to eq('invalid_params')
        expect(@file.reload.deleted_at).to be_nil
        expect(@file.file).to be_attached
      end
    end
  end
end
