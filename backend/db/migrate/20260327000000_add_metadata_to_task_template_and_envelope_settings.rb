class AddMetadataToTaskTemplateAndEnvelopeSettings < ActiveRecord::Migration[6.1]
  def change
    add_column :task_settings, :metadata, :text
    add_column :template_settings, :metadata, :text
    add_column :envelope_settings, :metadata, :text
  end
end
