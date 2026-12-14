import accept from "../../../redux/reducers/accept";
import {
  POST_ACCEPTANCE,
  POST_ACCEPTANCE_SUC,
  POST_ACCEPTANCE_FAL,
} from "../../../constants/acceptTypes";

describe("accept reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = accept(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.status).toBeNull();
    expect(state.error).toBeNull();
  });

  it("should set isLoading true on POST_ACCEPTANCE", () => {
    expect(accept(undefined, { type: POST_ACCEPTANCE }).isLoading).toBe(true);
  });

  it("should set status and stop loading on POST_ACCEPTANCE_SUC", () => {
    const state = accept(undefined, {
      type: POST_ACCEPTANCE_SUC,
      payload: { status: "accepted" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.status).toBe("accepted");
  });

  it("should set status and error on POST_ACCEPTANCE_FAL", () => {
    const state = accept(undefined, {
      type: POST_ACCEPTANCE_FAL,
      payload: { status: "rejected", error: "boom" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.status).toBe("rejected");
    expect(state.error).toBe("boom");
  });
});
