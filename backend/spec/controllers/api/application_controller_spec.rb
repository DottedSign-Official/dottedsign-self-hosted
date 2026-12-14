require "rails_helper"

RSpec.describe Api::ApplicationController, type: :controller do
  controller do
    prepend_before_action :allow_code_authentication_strategy
    skip_before_action :setup_current_member, only: [:api_for_unexpected_error, :api_for_parameter_missing]

    def api_for_register_freeable; end

    def api_for_unexpected_error
      raise NoMethodError, "undefined method `pdf' for #<ServiceFile id: 1>"
    end

    def api_for_parameter_missing
      params.require(:file)
    end
  end

  before(:each) do
    routes.draw do
      namespace :api do
        scope module: :application do
          get 'api_for_register_freeable'
          get 'api_for_unexpected_error'
          get 'api_for_parameter_missing'
        end
      end
    end
  end

  describe '#allow_code_authentication_strategy' do
    before(:each) do
      @path = :api_for_register_freeable
    end

    it 'should return 400003 if member is invalid' do
      task = FactoryBot.create(:quick_sign_task)
      params = {
        code: task.original_file.preview_code(task.processing_stages[0], will_expired: true)
      }
      Member.destroy_all
      
      get @path, params: params
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400003)
    end

    it 'should return 400061 if code is invalid' do      
      get @path, params: {code: 'invalid.preview.code'}
      expect(response).to have_http_status(400)
      expect(json['error_code']).to eq(400061)
    end

    it 'should return 401030 if member needs login first' do
      task = FactoryBot.create(:waiting_for_me1)
      params = {
        code: task.original_file.preview_code(task.processing_stages[0], will_expired: true)
      }
      
      get @path, params: params
      expect(response).to have_http_status(401)
      expect(json['error_code']).to eq(401030)
    end

    it 'should return 403035 if code is already expired' do
      task = FactoryBot.create(:quick_sign_task)
      params = {
        code: task.original_file.preview_code(task.processing_stages[0], will_expired: true)
      }
      mock_current_time(3.days.after)
      
      get @path, params: params
      expect(response).to have_http_status(403)
      expect(json['error_code']).to eq(403035)
    end
  end

  describe 'error detail' do
    around(:each) do |example|
      original = Rails.configuration.x.expose_error_message
      example.run
      Rails.configuration.x.expose_error_message = original
    end

    it 'should never expose backtrace but write it to the log' do
      allow(Rails.logger).to receive(:error)
      get :api_for_unexpected_error
      expect(json['error_message']).not_to include('.rb:')
      expect(Rails.logger).to have_received(:error).with(/NoMethodError: .*\n.*\.rb:\d+/)
    end

    it 'should keep missing parameter name but hide backtrace' do
      get :api_for_parameter_missing
      expect(response).to have_http_status(400)
      expect(json['error_message']).to include('param is missing or the value is empty: file')
      expect(json['error_message']).not_to include('.rb:')
    end

    context 'when expose_error_message is false' do
      before(:each) { Rails.configuration.x.expose_error_message = false }

      it 'should hide exception message for unexpected errors' do
        get :api_for_unexpected_error
        expect(response).to have_http_status(500)
        expect(json['error_code']).to eq(500000)
        expect(json['error_message']).to eq('internal server error')
      end
    end

    context 'when expose_error_message is true' do
      before(:each) { Rails.configuration.x.expose_error_message = true }

      it 'should include exception message for unexpected errors' do
        get :api_for_unexpected_error
        expect(response).to have_http_status(500)
        expect(json['error_message']).to include('undefined method `pdf')
      end
    end
  end
end