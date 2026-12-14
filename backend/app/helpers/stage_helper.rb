module StageHelper

  def setup_stage
    if params[:envelope_id].present?
      dummy_stage = DummyStage.find_by(id: params[:stage_id])
      @stage = StageFinder.find_by_sequence(dummy_stage&.source&.sign_stages, dummy_stage&.sequence)
    else
      @stage = SignStage.find_by(id: params[:stage_id])
    end
    error_response(:stage_not_found) if @stage.nil?
  end

end
