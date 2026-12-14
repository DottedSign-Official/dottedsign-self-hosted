module TaskRelated
  module Callbackable
    extend ActiveSupport::Concern

    def callback_params
      TaskRelated.callback_params_builder_class.new(self).build
    end
  end
end
