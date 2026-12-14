require 'shellwords'

module Document
  class PdfDecryptor
    extend CommandExecute

    DECRYPT_CMD = "--password=%{password} --decrypt %{input} %{output}".freeze

    def self.decrypt(input:, output:, password:)
      cmd = DECRYPT_CMD % {
        password: Shellwords.escape(password.to_s),
        input: Shellwords.escape(input.to_s),
        output: Shellwords.escape(output.to_s)
      }
      result = execute_system_cmd(:qpdf, cmd)
      raise ServiceError.new(:command_execute_failed, error_msg: "pdf decrypt failed: #{result}") if result.failed?
    end
  end
end
