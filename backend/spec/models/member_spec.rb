require 'rails_helper'

RSpec.describe Member, type: :model do
  describe '.setup_member' do
    before(:each) do
      mock_http_send
      @mail_job = double('MailCenterDelay', raise_if_server_failed: true)
    end

    it 'creates an unconfirmed temp member without sending confirmation mail' do
      expect(MailCenter).not_to receive(:delay)
      member = Member.setup_member('quick-signer@example.com', 'Quick Signer')
      expect(member).to be_persisted
      expect(member.is_registered).to be false
      expect(member.confirmed_at).to be_nil
    end

    it 'sends confirmation instructions when the temp member registers' do
      member = Member.setup_member('quick-signer@example.com')
      expect(MailCenter).to receive(:delay).and_return(@mail_job)
      expect(@mail_job).to receive(:raise_if_server_failed).with('confirmation_instruction', member.email, anything, anything, anything)
      expect(member.register(password: 'password', name: 'Quick Signer')).to be true
      member.reload
      expect(member.is_registered).to be true
      expect(member.confirmed_at).to be_nil
    end

    it 'returns the existing member without touching its confirmation' do
      existing = FactoryBot.create(:member_a)
      expect(MailCenter).not_to receive(:delay)
      expect(Member.setup_member(existing.email)).to eq(existing)
      expect(existing.reload.confirmed_at).not_to be_nil
    end
  end
end
