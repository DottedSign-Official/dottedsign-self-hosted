require 'rails_helper'

RSpec.describe JsonRequester, type: :service do
  let(:requester) { described_class.new('https://mail.example.com') }
  let(:logged) { [] }
  let(:params) do
    {
      b64pdf: 'PDFDATA',
      token: 'SECRET_TOKEN',
      file_link: 'https://sign.example.com/task?code=JWT_LINK',
      nested: { b64img: 'IMGDATA', doc_download_link: 'https://sign.example.com/download/JWT_NESTED' },
      email: 'user@example.com'
    }
  end

  before(:each) do
    allow(Rails.logger).to receive(:info) { |message| logged << message }
    allow(requester).to receive(:json_send).and_return({ 'status' => 200 })
    allow(requester).to receive(:normal_send).and_return({ 'status' => 200 })
  end

  describe '#http_send' do
    it 'should redact sensitive params (including nested ones) before logging' do
      requester.http_send(:post, '/api/mail', params)

      expect(logged.size).to eq(1)
      expect(logged.first).to include('[FILTERED]', 'user@example.com')
      expect(logged.first).not_to include('PDFDATA', 'SECRET_TOKEN', 'JWT_LINK', 'IMGDATA', 'JWT_NESTED')
    end

    it 'should send the original params untouched' do
      requester.http_send(:post, '/api/mail', params)

      expect(requester).to have_received(:json_send).with(:post, '/api/mail', params, {})
      expect(params[:token]).to eq('SECRET_TOKEN')
      expect(params[:nested][:b64img]).to eq('IMGDATA')
    end

    it 'should log the path as-is and route GET requests to normal_send' do
      requester.http_send(:get, '/api/v1/download/CODE?inline=1')

      expect(logged.first).to include('path: /api/v1/download/CODE?inline=1')
      expect(requester).to have_received(:normal_send).with(:get, '/api/v1/download/CODE?inline=1', {}, {})
    end

    it 'should pass non-hash params through to the log unchanged' do
      requester.http_send(:post, '/api/mail', 'plain body')

      expect(logged.first).to include('params: plain body')
    end
  end
end
