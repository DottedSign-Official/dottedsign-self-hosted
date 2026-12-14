# Be sure to restart your server when you modify this file.

# Configure parameters to be partially matched (e.g. passw matches password) and filtered from the log file.
# Use this to limit dissemination of sensitive information.
# See the ActiveSupport::ParameterFilter documentation for supported notations and behaviors.
# `:b64` covers b64pdf / b64img blobs sent to HSM; `/_link\z/` covers the JWT
# download links (file_link, doc_download_link, attachment_link, ...) passed to
# the mail service. JsonRequester#redact_for_log reuses this list.
Rails.application.config.filter_parameters += [
  :passw, :secret, :token, :_key, :crypt, :salt, :certificate, :otp, :ssn,
  :raw, :base64, /\Afile\z/, :b64, /_link\z/
]
