import license from "../../../redux/reducers/license";
import {
  GET_LICENSE,
  GET_LICENSE_FAL,
  GET_LICENSE_SUC,
} from "../../../constants/licenseTypes";

describe("license reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = license(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.data).toBeNull();
  });

  it("should set isLoading true on GET_LICENSE", () => {
    expect(license(undefined, { type: GET_LICENSE }).isLoading).toBe(true);
  });

  it("should set isLoading false on GET_LICENSE_FAL", () => {
    expect(license(undefined, { type: GET_LICENSE_FAL }).isLoading).toBe(false);
  });

  it("should set data and stop loading on GET_LICENSE_SUC", () => {
    const state = license(undefined, {
      type: GET_LICENSE_SUC,
      payload: { plan: "pro" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.data).toEqual({ plan: "pro" });
  });

  it("should not mutate the previous state object", () => {
    const prev = license(undefined, { type: "@@INIT" });
    license(prev, { type: GET_LICENSE });
    expect(prev.isLoading).toBe(false);
  });
});
