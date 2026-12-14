require 'rails_helper'

RSpec.describe TaskRelated::DefaultCallbackParamsBuilder do
  describe '#build' do
    let(:task) { create(:completed_task1) }

    it 'returns completed_at, download_link, and metadata' do
      task.task_setting.update!(metadata: '{"a":1}')
      detail = described_class.new(task).build
      expect(detail[:completed_at]).to eq(task.completed_at.to_i)
      expect(detail[:download_link]).to include(:completed, :audit_trail, :signature_compressed)
      expect(detail[:metadata]).to eq('{"a":1}')
    end

    context 'Envelope' do
      let(:envelope) { create(:completed_envelope) }

      it 'uses envelope_setting metadata' do
        envelope.envelope_setting.update!(metadata: '{"env":1}')
        detail = described_class.new(envelope).build
        expect(detail[:metadata]).to eq('{"env":1}')
      end
    end
  end
end

RSpec.describe 'TaskRelated.callback_params_builder_class' do
  let(:task) { create(:completed_task1) }

  after do
    TaskRelated.callback_params_builder_class = TaskRelated::DefaultCallbackParamsBuilder
  end

  it 'allows a customer subclass to change the payload' do
    customer_class = Class.new(TaskRelated::DefaultCallbackParamsBuilder) do
      def build
        super.except(:metadata).merge(partner_ref: 'X')
      end
    end
    TaskRelated.callback_params_builder_class = customer_class

    task.task_setting.update!(metadata: '{"a":1}')
    detail = task.callback_params
    expect(detail).not_to have_key(:metadata)
    expect(detail[:partner_ref]).to eq('X')
    expect(detail[:completed_at]).to eq(task.completed_at.to_i)
  end
end
