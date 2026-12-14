class Api::V1::TaskSettingsController < Api::ApplicationController
  before_action :setup_task
  before_action :check_ownership
  before_action :check_setting_editable
  before_action :setup_stage_setting_hash

  def setup
    updater = SettingUpdater.call(@task, current_member.id, @stage_setting_hash, task_setting_params)
    return error_response(updater.error) if updater.failed?
    success_response(updater.result)
  end

  private

  def check_setting_editable
    error_response(:invalid_action) unless @task.draft? || @task.waiting?
  end
end
