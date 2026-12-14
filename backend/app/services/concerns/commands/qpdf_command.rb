module Commands
  module QpdfCommand
    # qpdf exit codes: 0 = success, 2 = errors, 3 = warnings but the command completed
    WARNING_EXIT_CODE = 3

    def self.success?(exit_code, _stdout = '', _stderr = '')
      [0, WARNING_EXIT_CODE].include?(exit_code)
    end
  end
end