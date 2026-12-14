require 'shellwords'

module Document
  class PdfEncryptor
    extend CommandExecute

    ENCRYPT_CMD = "--encrypt %{password} %{password} 256 -- %{input} %{output}".freeze

    def self.encrypt(input:, output:, password:)
      cmd = ENCRYPT_CMD % {
        password: Shellwords.escape(password.to_s),
        input: Shellwords.escape(input.to_s),
        output: Shellwords.escape(output.to_s)
      }
      result = execute_system_cmd(:qpdf, cmd)
      raise ServiceError.new(:command_execute_failed, error_msg: "pdf encrypt failed: #{result}") if result.failed?
    end
  end
end
