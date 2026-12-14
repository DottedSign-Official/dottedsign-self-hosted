require 'rails_helper'

RSpec.describe Member, type: :model do
  describe '.setup_member password' do
    it 'does not give a temp member the shared default password' do
      member = Member.setup_member('temp-signer@example.com')
      expect(member).to be_persisted
      expect(member.is_registered).to be false
      expect(member.valid_password?(Secrets.default_password)).to be false
    end

    it 'lets the temp member choose a password when registering' do
      member = Member.setup_member('temp-register@example.com')
      member.update!(password: 'chosen-password', is_registered: true)
      expect(member.reload.valid_password?('chosen-password')).to be true
    end
  end
end
