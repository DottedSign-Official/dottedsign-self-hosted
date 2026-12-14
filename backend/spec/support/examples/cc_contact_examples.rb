RSpec.shared_examples 'cc_contact_examples' do |http_method, example_metadata = {}|
  include_context 'api_call'

  it 'should record cc_info into owner contact list', rpdoc_skip: true, **example_metadata do
    @params[:cc_info] = [
      { email: 'CC.User@test.com', name: 'CC User' },
      { email: 'test@email.com', name: '' },
      { email: '', name: 'test' }
    ]
    call_api(http_method, @path, @params, @headers)

    expect(response).to have_http_status(200)
    expect(@member.contacts.pluck(:email, :name)).to include(['cc.user@test.com', 'CC User'], ['test@email.com', 'test'])
    expect(@member.contacts.where(email: '')).not_to exist
  end

end
