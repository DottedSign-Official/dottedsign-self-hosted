require 'rails_helper'

RSpec.describe ApplicationCable::Connection, type: :channel do
  before(:each) do
    @member = mock_member(:member_me, skip_auth: true)
    @token = FactoryBot.create(:access_token, application: mock_client, resource_owner_id: @member.id)
  end

  it 'connects with a live access token' do
    connect "/socket?access_token=#{@token.token}"
    expect(connection.instance_variable_get(:@room_id)).to eq(@member.id)
  end

  it 'rejects an expired access token' do
    @token.update_columns(created_at: 3.days.ago)
    expect { connect "/socket?access_token=#{@token.token}" }.to have_rejected_connection
  end

  it 'rejects a revoked access token' do
    @token.revoke
    expect { connect "/socket?access_token=#{@token.token}" }.to have_rejected_connection
  end

  it 'rejects an inactive member' do
    @member.update!(status: :inactive)
    expect { connect "/socket?access_token=#{@token.token}" }.to have_rejected_connection
  end
end
