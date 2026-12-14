require 'rails_helper'

RSpec.describe TaskSetting, type: :model do
  describe '.setup_from_request' do
    let!(:task) { create(:sign_task, :own_by_me, :my_file) }
    let(:contacts) { Contact.where(member_id: task.owner_id) }

    def setup_cc_info(*cc_info)
      described_class.setup_from_request(task.owner_id, task.id, { cc_info: cc_info })
    end

    it 'finds an existing contact after normalizing cc email case' do
      contact = create(:contact, member: task.owner, email: 'jeff.lin+0@gmail.com')

      expect {
        setup_cc_info({ email: 'Jeff.Lin+0@gmail.com', name: 'Jeff Lin' })
      }.not_to change(Contact, :count)

      expect(contact.reload.name).to eq('Jeff Lin')
    end

    it 'records cc_info into the owner contact list' do
      setup_cc_info({ email: 'CC.User@test.com', name: 'CC User' })

      expect(contacts.pluck(:email, :name)).to include(['cc.user@test.com', 'CC User'])
    end

    it 'derives contact name from email when cc name is blank' do
      setup_cc_info({ email: 'test@email.com', name: '' })

      expect(contacts.find_by(email: 'test@email.com')&.name).to eq('test')
    end

    it 'does not save contact for cc with name but without email' do
      expect {
        setup_cc_info({ email: '', name: 'test' })
      }.not_to change(Contact, :count)
    end
  end
end
