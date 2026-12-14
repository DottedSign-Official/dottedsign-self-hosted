require 'rails_helper'

RSpec.describe Api::V1::SignTasks::NotifyController, type: :request do
  include_context 'rpdoc'

  before(:each) do |example|
    example.metadata[:rpdoc_action_key] = 'remind_now'
    example.metadata[:rpdoc_action_name] = 'send remind mail'
    example.metadata[:rpdoc_example_folders] = ['v1', 'sign_tasks', 'notify']

    @member = mock_member(:member_me, skip_auth: example.metadata[:skip_auth])
    @headers = {
      'Content-Type' => 'application/json',
      'Authorization' => 'Bearer {{rabbit_token}}'
    }
    @path = '/api/v1/sign_tasks/remind_now'
    mock_worker(Notification::SignRemindWorker)
  end

  describe '#remind_now' do
    before(:each) do
      @task = FactoryBot.create(:waiting_for_me1)
      @params = {
        sign_task_id: @task.id
      }
    end

    it 'should return 200 if email success', rpdoc_example_key: 200, rpdoc_example_name: 'send remind mail success' do
      post @path, params: @params.to_json, headers: @headers
      expect(response).to have_http_status(200)
    end

    it 'should return 400035 if task is not waiting', rpdoc_example_key: 400035, rpdoc_example_name: 'send remind mail failed (task not waiting)' do
      task = FactoryBot.create(:completed_task1)
      @params[:sign_task_id] = task.id
      post @path, params: @params.to_json, headers: @headers
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400035)
    end

    it 'should return 403033 if task not owned', rpdoc_example_key: 403033, rpdoc_example_name: 'send remind mail failed (task not owned)' do
      task = FactoryBot.create(:waiting_for_me1, owner: FactoryBot.create(:member_a))
      @params[:sign_task_id] = task.id
      post @path, params: @params.to_json, headers: @headers
      expect(response).to have_http_status(403)
      expect(json['error_code']).to eq(403033)
      expect(json['error_key']).to eq('task_not_owned')
      expect(Notification::SignRemindWorker).not_to have_received(:perform_async)
    end

    it 'should return 400003 if invalid member', rpdoc_example_key: 400003, rpdoc_example_name: 'send remind mail failed (invalid member)', skip_auth: true do
      @headers['Authorization'] = 'Bearer invalid-token'
      post @path, params: @params.to_json, headers: @headers
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400003)
      expect(json['error_key']).to eq('invalid_member')
    end
  end

end
