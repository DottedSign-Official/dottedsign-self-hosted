require 'rails_helper'

RSpec.describe FileTaskCreator, type: :service do
  describe '#call' do
    before(:each) do
      @member = mock_member(:member_me, skip_auth: true)
      mock_upload
      mock_file_processing_service
      mock_service(KmpdfTool::XfdfExporter, working_dir: nil)
      allow(ThumbnailMakerWorker).to receive(:perform_async)

      signer = FactoryBot.create(:member_a)
      @task_info = ActionController::Parameters.new(
        owner_id: @member.id,
        sign_type: 'create_and_invite',
        file_name: 'file_task_creator',
        has_order: true,
        file: Base64.strict_encode64(File.binread("#{Rails.root}/spec/fixtures/files/test.pdf")),
        stages: [
          {
            email: signer.email,
            name: signer.name,
            pdf_object_info: ['DottedSign_object_1'],
            xfdf_info: [
              {
                field_type: 'signature',
                object_id: 'DottedSign_object_1',
                page: 0,
                coord: [100, 200, 150, 250],
                options: { force: true }
              }
            ]
          }
        ]
      ).permit!
      @client_info = ActionController::Parameters.new(client: 'web', ip_address: '127.0.0.1').permit!
    end

    it 'should make the original thumbnail only through the worker, enqueued after the transaction commits' do
      open_transactions = ActiveRecord::Base.connection.open_transactions
      enqueued_open_transactions = nil
      allow(ThumbnailMakerWorker).to receive(:perform_async) do
        enqueued_open_transactions = ActiveRecord::Base.connection.open_transactions
      end

      creator = FileTaskCreator.call(@task_info, @client_info)

      expect(creator.success?).to eq(true)
      expect(ThumbnailMaker).not_to have_received(:call)
      expect(ThumbnailMakerWorker).to have_received(:perform_async).with(creator.task.original_file.id).once
      expect(enqueued_open_transactions).to eq(open_transactions)
    end

    it 'should not enqueue the thumbnail worker when the transaction rolls back' do
      mock_service(KmpdfTool::XfdfExporter, working_dir: nil, error: ServiceError.new(:file_not_ready))

      creator = FileTaskCreator.call(@task_info, @client_info)

      expect(creator.failed?).to eq(true)
      expect(SignTask.count).to eq(0)
      expect(ThumbnailMakerWorker).not_to have_received(:perform_async)
    end
  end
end
