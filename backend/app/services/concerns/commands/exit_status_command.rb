module Commands
  # POSIX default: exit code 0 is the only success (nil = killed by a signal)
  module ExitStatusCommand
    def self.success?(exit_code, _stdout = '', _stderr = '')
      exit_code == 0
    end
  end
end
