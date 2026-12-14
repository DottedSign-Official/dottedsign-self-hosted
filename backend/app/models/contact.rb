class Contact < ApplicationRecord
  belongs_to :member

  before_save :check_contact_info
  validates :email, presence: true, uniqueness: { scope: :member_id, case_sensitive: false }
  class << self

    # contact_info may be string-keyed (e.g. Setting#cc_info read back from a json column)
    # Callers such as FileTaskCreator run inside a long transaction. Writing the contact there keeps the
    # (member_id, email) row locked until commit, so concurrent task creations sharing a signer email
    # wait for each other. Defer the write until the outermost transaction commits (skipped on rollback).
    def setup_for_member(member_id, contact_info)
      contact_info = contact_info.to_h.with_indifferent_access
      normalized_email = contact_info[:email].to_s.downcase
      return false if normalized_email.blank?

      attributes = contact_info.slice(*Contact.column_names).merge(email: normalized_email)
      ActiveRecord.after_all_transactions_commit { save_for_member(member_id, normalized_email, attributes) }
    end

    def basic_infos
      all.map do |contact|
        contact.basic_info
      end
    end

    private

    # Runs after commit: an exception here would surface to the caller although the task is already
    # committed, so a failed contact write is logged instead of raised.
    def save_for_member(member_id, normalized_email, attributes)
      contact = find_or_initialize_by(member_id: member_id, email: normalized_email)
      contact.assign_attributes(attributes)
      contact.save
    rescue ActiveRecord::ActiveRecordError => e
      Rails.logger.error("[Contact.setup_for_member] member_id=#{member_id} #{e.class}: #{e.message}")
      false
    end

  end

  def basic_info
    as_json(only: [:email, :name, :phone])
  end

  private

  def check_contact_info
    self.email.downcase!
    self.name = email.split('@').first if name.blank?
  end
end
