require 'json_requester'

# The json_requester gem logs the full request params via `puts` (see its
# #http_send), which floods logs with huge base64 blobs such as b64pdf/b64img in
# HSM requests and leaks credentials. Route the request log through Rails.logger
# and redact sensitive keys instead.
#
# Redaction reuses `Rails.application.config.filter_parameters` (see
# config/initializers/filter_parameter_logging.rb) so there is a single list of
# sensitive keys shared with request logging. The filter is built per call on
# purpose: this file loads before filter_parameter_logging.rb, so caching it in
# a constant would capture the list before the project keys are appended.
#
# We reopen the class and override #http_send
class JsonRequester
  def http_send(http_method, path, params = {}, headers = {}, **options)
    Rails.logger.info(
      "send #{http_method} request to #{host} with " \
      "path: #{path} params: #{redact_for_log(params)}"
    )
    if http_method == :get
      normal_send(http_method, path, params, headers, **options)
    else
      json_send(http_method, path, params, headers, **options)
    end
  end

  private

  def redact_for_log(params)
    return params unless params.is_a?(Hash)

    ActiveSupport::ParameterFilter.new(Rails.application.config.filter_parameters).filter(params)
  end
end
