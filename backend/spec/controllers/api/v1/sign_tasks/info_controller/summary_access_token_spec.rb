require 'rails_helper'

# Bearer token must be alive (not expired, not revoked) for any authenticated API.
RSpec.describe Api::V1::SignTasks::InfoController, type: :request do
  before(:each) do
    @member = mock_member(:member_me, skip_auth: true)
    @token = FactoryBot.create(:access_token, application: mock_client, resource_owner_id: @member.id)
    @headers = { 'Authorization' => "Bearer #{@token.token}" }
    @path = '/api/v1/sign_tasks/summary'
  end

  describe '#summary with a real access token' do
    it 'should return 200 with a live token' do
      get @path, headers: @headers
      expect(response).to have_http_status(200)
    end

    it 'should return 400002 when the token is expired' do
      @token.update_columns(created_at: 3.days.ago)
      get @path, headers: @headers
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400002)
      expect(json['error_key']).to eq('invalid_token')
    end

    it 'should return 400002 when the token is revoked' do
      @token.revoke
      get @path, headers: @headers
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400002)
      expect(json['error_key']).to eq('invalid_token')
    end

    it 'should return 400003 when the token does not exist' do
      get @path, headers: { 'Authorization' => 'Bearer unknown' }
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400003)
      expect(json['error_key']).to eq('invalid_member')
    end
  end
end
