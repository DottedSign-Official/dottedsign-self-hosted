import verify from "../../../redux/reducers/verify";
import {
  POST_VERIFY,
  POST_VERIFY_SUC,
  POST_VERIFY_FAL,
} from "../../../constants/verifyTypes";

describe("verify reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = verify(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.isVerified).toBe(false);
  });

  it("should set isLoading true on POST_VERIFY", () => {
    expect(verify(undefined, { type: POST_VERIFY }).isLoading).toBe(true);
  });

  it("should set isVerified true and stop loading on POST_VERIFY_SUC", () => {
    const state = verify(undefined, { type: POST_VERIFY_SUC });
    expect(state.isLoading).toBe(false);
    expect(state.isVerified).toBe(true);
  });

  it("should set isVerified false and stop loading on POST_VERIFY_FAL", () => {
    const dirty = verify(undefined, { type: POST_VERIFY_SUC });
    const state = verify(dirty, { type: POST_VERIFY_FAL });
    expect(state.isLoading).toBe(false);
    expect(state.isVerified).toBe(false);
  });

  it("should not mutate the previous state object", () => {
    const prev = verify(undefined, { type: "@@INIT" });
    verify(prev, { type: POST_VERIFY });
    expect(prev.isLoading).toBe(false);
  });
});
