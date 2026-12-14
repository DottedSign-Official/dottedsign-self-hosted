require 'rails_helper'

RSpec.describe Contact, type: :model do
  let(:member) { create(:member_a) }

  describe '.setup_for_member' do
    it 'finds an existing contact after normalizing email case' do
      contact = create(:contact, member: member, email: 'jeff.lin+0@gmail.com')
            
      expect {
        described_class.setup_for_member(member.id, { email: 'Jeff.Lin+0@gmail.com', name: 'Jeff Lin' })
      }.not_to change(described_class, :count)
    
      expect(contact.reload.name).to eq('Jeff Lin')
    end

    it 'normalizes the saved email before persistence' do
      described_class.setup_for_member(member.id, { email: 'Jeff.Lin+1@gmail.com', phone: '12345678' })

      saved_contact = described_class.find_by(member_id: member.id, email: 'jeff.lin+1@gmail.com')

      expect(saved_contact).to be_present
      expect(saved_contact.phone).to eq('12345678')
    end

    it 'accepts string-keyed contact info' do
      described_class.setup_for_member(member.id, { 'email' => 'CC.User@test.com', 'name' => 'CC User' })

      saved_contact = described_class.find_by(member_id: member.id, email: 'cc.user@test.com')

      expect(saved_contact&.name).to eq('CC User')
    end

    it 'derives name from email when name is blank' do
      described_class.setup_for_member(member.id, { email: 'test@email.com', name: '' })

      saved_contact = described_class.find_by(member_id: member.id, email: 'test@email.com')

      expect(saved_contact&.name).to eq('test')
    end

    it 'does not save contact with name but without email' do
      expect {
        described_class.setup_for_member(member.id, { email: '', name: 'test' })
        described_class.setup_for_member(member.id, { email: nil, name: 'test' })
      }.not_to change(described_class, :count)
    end

    context 'when called inside a transaction' do
      it 'writes the contact only after the transaction commits' do
        contact = create(:contact, member: member, email: 'signer@example.com', name: 'Old Name')

        ActiveRecord::Base.transaction do
          described_class.setup_for_member(member.id, { email: 'signer@example.com', name: 'New Name' })

          expect(contact.reload.name).to eq('Old Name')
        end

        expect(contact.reload.name).to eq('New Name')
      end

      it 'does not write the contact when the transaction rolls back' do
        ActiveRecord::Base.transaction do
          described_class.setup_for_member(member.id, { email: 'rollback@example.com', name: 'Someone' })
          raise ActiveRecord::Rollback
        end

        expect(described_class.find_by(member_id: member.id, email: 'rollback@example.com')).to be_nil
      end
    end

    it 'logs instead of raising when the contact write fails' do
      allow(described_class).to receive(:find_or_initialize_by).and_raise(ActiveRecord::StatementInvalid, 'boom')
      allow(Rails.logger).to receive(:error)

      expect {
        described_class.setup_for_member(member.id, { email: 'broken@example.com', name: 'Someone' })
      }.not_to raise_error
      expect(Rails.logger).to have_received(:error).with(/Contact.setup_for_member.*StatementInvalid/)
    end
  end

  describe 'validations' do
    it 'requires email' do
      expect(build(:contact, member: member, email: '', name: 'test')).not_to be_valid
    end
  end
end
