require 'rails_helper'

RSpec.describe CommandExecute do
  let(:runner) { Class.new { extend CommandExecute } }

  describe '#execute_system_cmd' do
    it 'rejects programs not in the allowlist' do
      expect { runner.execute_system_cmd(:rm, '-rf /') }
        .to raise_error(ServiceError)
    end

    it 'runs the program without a shell so metacharacters are not interpreted' do
      stub_const('CommandExecute::ALLOW_COMMAND_MAP', { echo: 'echo' })

      expect(runner.execute_system_cmd(:echo, 'hello $(whoami) ; id')).to eq('hello $(whoami) ; id')
    end

    it 'does not deadlock when stdout exceeds the 64KB pipe buffer' do
      stub_const('CommandExecute::ALLOW_COMMAND_MAP', { seq: 'seq' })

      result = runner.execute_system_cmd(:seq, '1 20000')

      expect(result.bytesize).to be > 65_536
      expect(result.lines.last.chomp).to eq('20000')
    end

    it 'returns stderr when the command exits with a failure status' do
      stub_const('CommandExecute::ALLOW_COMMAND_MAP', { ruby: RbConfig.ruby })

      result = runner.execute_system_cmd(:ruby, %q{-e 'STDOUT.puts "ok text"; STDERR.puts "error: boom"; exit 1'})

      # child ruby inherits RUBYOPT and may print bundler warnings to stderr first
      expect(result).to end_with('error: boom')
      expect(result.failed?).to eq(true)
    end

    it 'treats qpdf warning exit code 3 as success and returns stdout' do
      stub_const('CommandExecute::ALLOW_COMMAND_MAP', { qpdf: RbConfig.ruby })

      result = runner.execute_system_cmd(:qpdf, %q{-e 'STDOUT.puts "shown output"; STDERR.puts "WARNING: something"; exit 3'})

      expect(result).to eq('shown output')
      expect(result.success?).to eq(true)
    end

    it 'kills the process group and raises when the command exceeds the timeout' do
      stub_const('CommandExecute::ALLOW_COMMAND_MAP', { sleep: 'sleep' })
      stub_const('CommandExecute::COMMAND_TIMEOUT', 1)

      expect { runner.execute_system_cmd(:sleep, '30') }
        .to raise_error(CommandExecute::CommandTimeoutError, /timed out after 1 seconds/)
    end

    it 'escalates to KILL when the command ignores TERM' do
      stub_const('CommandExecute::ALLOW_COMMAND_MAP', { ruby: RbConfig.ruby })
      stub_const('CommandExecute::COMMAND_TIMEOUT', 1)
      stub_const('CommandExecute::TERM_GRACE_PERIOD', 0.2)
      # --disable=gems,rubyopt so the trap is installed well before the timeout fires
      code = 'Signal.trap("TERM", "IGNORE"); File.write(ARGV.fetch(0), Process.pid); sleep 30'
      child_pid = nil

      Dir.mktmpdir do |dir|
        pid_file = File.join(dir, 'child.pid')
        expect { runner.execute_system_cmd(:ruby, Shellwords.join(['--disable=gems,rubyopt', '-e', code, pid_file])) }
          .to raise_error(CommandExecute::CommandTimeoutError)

        child_pid = Integer(File.read(pid_file))
        expect(process_exists?(child_pid)).to eq(false)
      end
    ensure
      Process.kill('KILL', child_pid) if child_pid && process_exists?(child_pid)
    end

    it 'never writes the password to the log' do
      allow(Rails.logger).to receive(:info)
      input = Rails.root.join('spec/fixtures/files/test_protected_1111.pdf').to_s
      output = File.join(Dir.mktmpdir, 'out.pdf')

      runner.execute_system_cmd(:qpdf, "--password=1111 --decrypt #{Shellwords.escape(input)} #{Shellwords.escape(output)}")

      expect(Rails.logger).not_to have_received(:info).with(a_string_including('--password=1111'))
      expect(Rails.logger).to have_received(:info).with(a_string_including('--password=[FILTERED]'))
    end
  end

  describe '#mask_sensitive_args' do
    it 'masks qpdf --password= values' do
      masked = runner.mask_sensitive_args('--password=Secret123 --decrypt in.pdf out.pdf')
      expect(masked).to eq('--password=[FILTERED] --decrypt in.pdf out.pdf')
    end

    it 'masks qpdf positional --encrypt passwords' do
      masked = runner.mask_sensitive_args('--encrypt Secret123 Secret123 256 -- in.pdf out.pdf')
      expect(masked).to eq('--encrypt [FILTERED] [FILTERED] 256 -- in.pdf out.pdf')
    end

    it 'masks psig --key-store-password and --pdf-password values' do
      masked = runner.mask_sensitive_args('sign --key-store-password ks-secret --pdf-password pdf-secret --input-file in.pdf')
      expect(masked).to eq('sign --key-store-password [FILTERED] --pdf-password [FILTERED] --input-file in.pdf')
    end

    it 'leaves non-sensitive args untouched' do
      arg_string = '--decrypt in.pdf out.pdf --level PAdES_BASELINE_LT'
      expect(runner.mask_sensitive_args(arg_string)).to eq(arg_string)
    end
  end

  # the child is our own direct child, reaped by popen3's wait thread before
  # kill_process_group returns, so a plain signal-0 probe is enough
  def process_exists?(pid)
    Process.kill(0, pid)
    true
  rescue Errno::ESRCH
    false
  end

  describe CommandExecute::CommandResult do
    def build_result(program_name, stdout: '', stderr: '', exit_code: 0)
      described_class.new(program_name, stdout, stderr, exit_code)
    end

    it 'treats exit 0 as success and non-zero or nil (killed by signal) as failure by default' do
      expect(build_result(:ffmpeg, exit_code: 0).success?).to eq(true)
      expect(build_result(:ffmpeg, exit_code: 1).failed?).to eq(true)
      expect(build_result(:ffmpeg, exit_code: nil).failed?).to eq(true)
    end

    it 'treats qpdf warning exit code 3 as success and error exit code 2 as failure' do
      expect(build_result(:qpdf, exit_code: 3).success?).to eq(true)
      expect(build_result(:qpdf, exit_code: 2).failed?).to eq(true)
    end

    it 'judges kmpdf by output text because its exit code is not discriminating' do
      expect(build_result(:kmpdf, stdout: 'Convert Done', exit_code: 1).success?).to eq(true)
      expect(build_result(:kmpdf, stderr: 'error: broken file', exit_code: 0).failed?).to eq(true)
      expect(build_result(:kmpdf, stdout: 'error recovered, Done').success?).to eq(true)
      expect(build_result(:kmpdf).success?).to eq(true)
    end

    it 'judges psig by exit code: 0 success, 1 runtime failure, 2 usage error' do
      expect(build_result(:psig, stdout: 'signed', exit_code: 0).success?).to eq(true)
      expect(build_result(:psig, stderr: 'signing failed', exit_code: 1).failed?).to eq(true)
      expect(build_result(:psig, stderr: 'Missing required option', exit_code: 2).failed?).to eq(true)
    end

    it 'treats an output-judged program killed by a signal (nil exit code) as failure' do
      expect(build_result(:kmpdf, stdout: 'Done', exit_code: nil).failed?).to eq(true)
    end

    it 'reads as stdout on success and stderr on failure, falling back to the other stream' do
      expect(build_result(:ffmpeg, stdout: 'out text', stderr: 'noise', exit_code: 0)).to eq('out text')
      expect(build_result(:ffmpeg, stdout: 'out text', stderr: 'boom', exit_code: 1)).to eq('boom')
      expect(build_result(:ffmpeg, stdout: 'out text', stderr: '', exit_code: 1)).to eq('out text')
      expect(build_result(:ffmpeg, stdout: '', stderr: 'warned', exit_code: 0)).to eq('warned')
    end
  end
end
