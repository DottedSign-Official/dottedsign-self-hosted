import common from "../../../redux/reducers/common";
import {
  OPEN_TOAST,
  CLOSE_TOAST,
  OPEN_MODAL,
  CLOSE_MODAL,
  GET_COUNTRIES_SUC,
  OPEN_COVER,
  CLEAR_COVER,
} from "../../../constants/commonTypes";

describe("common reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = common(undefined, { type: "@@INIT" });
    expect(state.isToast).toBe(false);
    expect(state.modalType).toBeNull();
  });

  it("should set toast fields from action.toastId/payload/data on OPEN_TOAST", () => {
    const state = common(undefined, {
      type: OPEN_TOAST,
      toastId: "id1",
      payload: "success",
      data: { msg: "ok" },
    });
    expect(state.isToast).toBe(true);
    expect(state.toastId).toBe("id1");
    expect(state.toastType).toBe("success");
    expect(state.toastData).toEqual({ msg: "ok" });
  });

  it("should default toastId to null when action.toastId missing on OPEN_TOAST", () => {
    const state = common(undefined, {
      type: OPEN_TOAST,
      payload: "error",
    });
    expect(state.toastId).toBeNull();
  });

  it("should clear toast flags but keep toastData on CLOSE_TOAST", () => {
    const dirty = common(undefined, {
      type: OPEN_TOAST,
      toastId: "id1",
      payload: "success",
      data: { msg: "ok" },
    });
    const state = common(dirty, { type: CLOSE_TOAST });
    expect(state.isToast).toBe(false);
    expect(state.toastId).toBeNull();
    expect(state.toastType).toBeNull();
    expect(state.toastData).toEqual({ msg: "ok" });
  });

  it("should set modal fields on OPEN_MODAL", () => {
    const state = common(undefined, {
      type: OPEN_MODAL,
      payload: { modalType: "confirm", modalData: { id: 1 } },
    });
    expect(state.modalType).toBe("confirm");
    expect(state.modalData).toEqual({ id: 1 });
  });

  it("should clear modal fields on CLOSE_MODAL", () => {
    const dirty = common(undefined, {
      type: OPEN_MODAL,
      payload: { modalType: "confirm", modalData: { id: 1 } },
    });
    const state = common(dirty, { type: CLOSE_MODAL });
    expect(state.modalType).toBeNull();
    expect(state.modalData).toBeNull();
  });

  it("should set countries on GET_COUNTRIES_SUC", () => {
    expect(
      common(undefined, { type: GET_COUNTRIES_SUC, payload: ["TW"] }).countries,
    ).toEqual(["TW"]);
  });

  it("should set cover fields on OPEN_COVER", () => {
    const state = common(undefined, {
      type: OPEN_COVER,
      payload: { coverType: "loading", coverData: { pct: 50 } },
    });
    expect(state.coverType).toBe("loading");
    expect(state.coverData).toEqual({ pct: 50 });
  });

  it("should clear cover fields on CLEAR_COVER", () => {
    const dirty = common(undefined, {
      type: OPEN_COVER,
      payload: { coverType: "loading", coverData: { pct: 50 } },
    });
    const state = common(dirty, { type: CLEAR_COVER });
    expect(state.coverType).toBeNull();
    expect(state.coverData).toBeNull();
  });

  it("should not mutate the previous state object", () => {
    const prev = common(undefined, { type: "@@INIT" });
    common(prev, { type: OPEN_MODAL, payload: { modalType: "x" } });
    expect(prev.modalType).toBeNull();
  });
});
