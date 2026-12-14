require 'rails_helper'

RSpec.describe TaskRelated::Callbackable do
  describe '#callback_params' do
    let(:task) { create(:completed_task1) }

    it 'includes metadata from task_setting when present' do
      task.task_setting.update!(metadata: '{"ref":"abc"}')
      expect(task.callback_params[:metadata]).to eq('{"ref":"abc"}')
    end

    it 'includes nil metadata when task_setting has no metadata' do
      task.task_setting.update!(metadata: nil)
      expect(task.callback_params[:metadata]).to be_nil
    end

    context 'Envelope' do
      let(:envelope) { create(:completed_envelope) }

      it 'includes metadata from envelope_setting when present' do
        envelope.envelope_setting.update!(metadata: '{"env":"1"}')
        expect(envelope.callback_params[:metadata]).to eq('{"env":"1"}')
      end

      it 'includes nil metadata when envelope_setting has no metadata' do
        envelope.envelope_setting.update!(metadata: nil)
        expect(envelope.callback_params[:metadata]).to be_nil
      end
    end
  end
end
