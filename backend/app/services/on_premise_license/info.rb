module OnPremiseLicense
  class Info < ServiceCaller
    attr_reader :license

    def call
      verify_license
      @result = license_info
    end

    private

    def verify_license
      verify = OnPremiseLicense::Verify.call(LICENSE_KEY)
      raise ServiceError.new(verify.error.key) if verify.failed?
      @license = verify.license
    end

    def license_info
      {
        starts_at: format_time(@license&.starts_at),
        expires_at: format_time(@license&.expires_at),
      }.merge(license_restrictions)
    end

    # Exports every restriction in the license as-is, then applies explicit
    # overrides. To customize, override `restriction_overrides` in a subclass.
    def license_restrictions
      restrictions = @license&.restrictions || {}
      restrictions.merge(restriction_overrides(restrictions))
    end

    def restriction_overrides(restrictions)
      {
        template: template_license(restrictions[:template]),
        otp_verify: otp_verify_license(restrictions[:otp_verify]),
        certificate_authority: certificate_authority_license(restrictions[:certificate_authority])
      }
    end

    def format_time(value)
      time = value&.in_time_zone
      time&.strftime('%Y-%m-%dT%H:%M%:z')&.sub(/\+00:00\z/, 'Z')
    end

    def template_license(restriction)
      return if restriction.nil?
      restriction["group_share"] = GROUP_TEMPLATE_SHARE_ENABLE
      restriction
    end

    def otp_verify_license(restriction)
      return if restriction.nil?
      restriction["cht_cert_enable"] = false unless Settings.default.ca.ca_enable
      restriction
    end

    def certificate_authority_license(restriction)
      return if restriction.nil?
      restriction["system_ca_enable"] = SYSTEM_CA_USE
      restriction["system_ca_enable"] = false unless Settings.default.ca.ca_enable
      restriction
    end

  end
end