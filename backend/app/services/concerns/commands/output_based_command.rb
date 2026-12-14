module Commands
  # for programs (kmpdf) whose exit code does not distinguish success
  # from failure: the verdict is read from the output text instead — failed
  # when failed_regex matches and the completion marker 'Done' is absent
  class OutputBasedCommand
    def initialize(failed_regex)
      @failed_regex = failed_regex
    end

    def success?(exit_code, stdout = '', stderr = '')
      return false if exit_code.nil?

      output = "#{stdout}\n#{stderr}"
      !@failed_regex.match?(output) || output.include?('Done')
    end
  end
end
