module TaskRelated
  class << self
    attr_accessor :callback_params_builder_class
  end

  # Which builder class `TaskRelated::Callbackable#callback_params` uses (default: `DefaultCallbackParamsBuilder`).
  #   TaskRelated.callback_params_builder_class = CustomerX::CallbackParamsBuilder
  class DefaultCallbackParamsBuilder
    def initialize(source)
      @source = source
    end

    def build
      {
        completed_at: completed_at,
        download_link: download_link_hash,
        metadata: setting_metadata
      }
    end

    protected

    def completed_at
      @source.completed_at.to_i
    end

    def download_link_hash
      {
        completed: @source.completed_file.download_link,
        audit_trail: @source.audit_trail_file.download_link,
        signature_compressed: @source.signature_compressed_file&.download_link
      }
    end

    def setting_metadata
      if @source.respond_to?(:task_setting) && @source.task_setting
        @source.task_setting.metadata
      elsif @source.respond_to?(:envelope_setting) && @source.envelope_setting
        @source.envelope_setting.metadata
      end
    end
  end

  # Example of a customer-specific payload
  # class CustomCallbackParamsBuilder < DefaultCallbackParamsBuilder
  #   def build
  #     super.merge(custom_field: 'custom_value')
  #   end
  # end
end

TaskRelated.callback_params_builder_class = TaskRelated::DefaultCallbackParamsBuilder