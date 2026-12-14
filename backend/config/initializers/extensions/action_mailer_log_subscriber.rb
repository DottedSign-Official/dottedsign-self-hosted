require 'action_mailer/log_subscriber'

# ActionMailer::LogSubscriber#deliver dumps the whole encoded mail via
# `debug { event.payload[:mail] }` — headers, the full HTML body and any
# base64-encoded attachments. On deployments running at debug log level this
# floods sidekiq.log and leaks the mail body plus one-time access links
# (file-link / doc-download-link carry JWTs that grant task access). Strip the
# body and redact those links before the mail is logged.
module ActionMailerLogRedaction
  SENSITIVE_HEADERS = %w[file-link doc-download-link].freeze
  REDACTED = '[FILTERED]'
  REDACTED_BODY = '[FILTERED BODY]'
  HEADER_BODY_SEPARATOR = "\r\n\r\n"

  def deliver(event)
    original_mail = event.payload[:mail]
    event.payload[:mail] = redact_mail(original_mail) if original_mail.is_a?(String)
    super
  ensure
    event.payload[:mail] = original_mail if original_mail
  end

  private

  def redact_mail(mail)
    header_block = mail.split(HEADER_BODY_SEPARATOR, 2).first.to_s
    "#{redact_headers(header_block)}#{HEADER_BODY_SEPARATOR}#{REDACTED_BODY}"
  end

  def redact_headers(header_block)
    redacting = false
    header_block.each_line.filter_map do |line|
      if (name = line[/\A(\S[^:]*):/, 1])
        redacting = SENSITIVE_HEADERS.include?(name.downcase)
        redacting ? "#{name}: #{REDACTED}\r\n" : line
      elsif redacting && line =~ /\A[ \t]/
        next # drop folded continuation of a redacted header
      else
        redacting = false
        line
      end
    end.join
  end
end

ActionMailer::LogSubscriber.prepend(ActionMailerLogRedaction)
