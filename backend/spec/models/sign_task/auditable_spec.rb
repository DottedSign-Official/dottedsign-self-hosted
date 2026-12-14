require 'rails_helper'

RSpec.describe SignTask::Auditable, type: :model do
  describe '#audit_trails_pdf_download_info' do
    before(:each) do
      mock_download
      @task = FactoryBot.create(:completed_task1)
      @task.service_files.where(label: 'audit_trail').destroy_all
      @task.reload

      allow_any_instance_of(AuditTrailGenerateWorker).to receive(:perform) do |_worker, task_id|
        FactoryBot.create(:uploaded_file, storable: SignTask.find(task_id), label: 'audit_trail')
      end
    end

    it 'should generate and download audit trail if it does not exist yet' do
      expect(@task.audit_trails_pdf_download_info[:content]).to be_present
    end
  end
end
