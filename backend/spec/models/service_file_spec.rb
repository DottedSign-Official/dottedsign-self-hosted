require 'rails_helper'

RSpec.describe ServiceFile, type: :model do
  describe '#file_name' do
    let(:task) { create(:sign_task, :own_by_me, :my_file) }

    context 'when the file is a reference file' do
      let(:reference_id) { 'reference_file_e7fdfd20-2e7f-11ed-ae87-c7976acf797c' }
      let(:service_file) { create(:service_file, storable: task, label: reference_id) }

      before do
        create(:task_setting, sign_task: task, reference_setting: [
                 { 'file_name' => '端午.png', 'reference_type' => 'png', 'reference_id' => reference_id }
               ])
      end

      it 'returns the reference file name without extension' do
        expect(service_file.file_name).to eq('端午')
      end
    end

    context 'when the file is a completed reference file' do
      let(:reference_id) { 'completed_reference_file_e7fdfd20-2e7f-11ed-ae87-c7976acf797c' }
      let(:service_file) { create(:service_file, storable: task, label: reference_id) }

      before do
        create(:task_setting, sign_task: task, completed_reference_setting: [
                 { 'file_name' => '_nul (4).pdf', 'reference_type' => 'pdf', 'reference_id' => reference_id }
               ])
      end

      it 'returns the completed reference file name without extension' do
        expect(service_file.file_name).to eq('_nul (4)')
      end
    end

    context 'when the reference setting entry is missing' do
      let(:reference_id) { 'reference_file_no-setting' }
      let(:service_file) { create(:service_file, storable: task, label: reference_id) }

      before { create(:task_setting, sign_task: task) }

      it 'falls back to the label' do
        expect(service_file.file_name).to eq(reference_id)
      end
    end

    context 'when the file is a task file' do
      let(:service_file) { create(:service_file, storable: task, label: 'completed_file') }

      it 'returns the storable file name' do
        expect(service_file.file_name).to eq(task.file_name)
      end
    end

    context 'when the storable is not previewable' do
      let(:member) { create(:member_me) }
      let(:service_file) { create(:service_file, storable: member, label: 'avatar') }

      it 'returns the label' do
        expect(service_file.file_name).to eq('avatar')
      end
    end
  end
end
