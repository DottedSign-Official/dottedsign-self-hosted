require 'rails_helper'

RSpec.describe Api::V1::Members::InfoController, type: :request do
  include_context 'rpdoc'

  before(:each) do |example|
    example.metadata[:rpdoc_action_key] = 'contact_list'
    example.metadata[:rpdoc_action_name] = 'get member contact list'
    example.metadata[:rpdoc_example_folders] = ['v1','members', 'info']

    @member = mock_member(:member_me, skip_auth: example.metadata[:skip_auth])
    @headers = {'Authorization' => 'Bearer {{rabbit_token}}'}
    @path = '/api/v1/members/contact_list'
  end

  describe '#contact_list' do

    it 'should return 200 and get member contact list', rpdoc_example_key: 200, rpdoc_example_name: 'get member contact list success' do
      FactoryBot.create(:contact, member: @member)
      FactoryBot.create(:contact, member: @member)
      get @path, headers: @headers
      expect(response).to have_http_status(200)
      expect(json['data'].length).to eq(2)
    end

    it 'should list cc contacts recorded by task creation', rpdoc_skip: true do
      signer = FactoryBot.create(:member_a)
      task_params = {
        file_name: 'cc_contact_flow',
        has_order: true,
        stages: [{ email: signer.email, name: signer.name, xfdf_info: [] }],
        cc_info: [
          { email: 'CC.User@test.com', name: 'CC User' },
          { email: 'test@email.com', name: '' },
          { email: '', name: 'test' }
        ]
      }
      post '/api/v1/sign_tasks', params: task_params.to_json, headers: @headers.merge('Content-Type' => 'application/json')
      expect(response).to have_http_status(200)

      get @path, headers: @headers
      expect(response).to have_http_status(200)
      expect(json['data']).to include(
        include('email' => 'cc.user@test.com', 'name' => 'CC User'),
        include('email' => 'test@email.com', 'name' => 'test')
      )
      expect(json['data'].pluck('email')).not_to include('')
    end

    it 'should return 400003 if invalid member', rpdoc_example_key: 400003, rpdoc_example_name: 'get member contact list failed (invalid member)', skip_auth: true do
      @headers['Authorization'] = 'Bearer invalid-token'
      get @path, headers: @headers
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400003)
      expect(json['error_key']).to eq('invalid_member')
    end
  end
end
