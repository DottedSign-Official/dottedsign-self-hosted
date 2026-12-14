import label from "../../../redux/reducers/label";
import {
  GET_LABELS,
  GET_LABELS_SUC,
  GET_LABELS_FAL,
  CREATE_LABEL,
  CREATE_LABEL_SUC,
  CREATE_LABEL_FAL,
  PUT_LABEL,
  PUT_LABEL_SUC,
  PUT_LABEL_FAL,
  DEL_LABEL,
  DEL_LABEL_SUC,
  DEL_LABEL_FAL,
  RESET_LABELS,
  SET_LABEL_FOCUS,
  MANAGE_LABEL,
  MANAGE_LABEL_SUC,
  MANAGE_LABEL_FAL,
} from "../../../constants/labelTypes";

describe("label reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = label(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.labels).toBeNull();
    expect(state.labelFocus).toBeNull();
  });

  it.each([
    [GET_LABELS],
    [CREATE_LABEL],
    [PUT_LABEL],
    [DEL_LABEL],
    [MANAGE_LABEL],
  ])("should set isLoading true on %s", (type) => {
    expect(label(undefined, { type }).isLoading).toBe(true);
  });

  it.each([
    [GET_LABELS_FAL],
    [CREATE_LABEL_FAL],
    [CREATE_LABEL_SUC],
    [PUT_LABEL_SUC],
    [PUT_LABEL_FAL],
    [DEL_LABEL_SUC],
    [DEL_LABEL_FAL],
    [MANAGE_LABEL_SUC],
    [MANAGE_LABEL_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(label(undefined, { type }).isLoading).toBe(false);
  });

  it("should set labels on GET_LABELS_SUC", () => {
    const state = label(undefined, {
      type: GET_LABELS_SUC,
      payload: ["l1", "l2"],
    });
    expect(state.isLoading).toBe(false);
    expect(state.labels).toEqual(["l1", "l2"]);
  });

  it("should clear labels on RESET_LABELS", () => {
    const dirty = label(undefined, {
      type: GET_LABELS_SUC,
      payload: ["l1"],
    });
    const state = label(dirty, { type: RESET_LABELS });
    expect(state.labels).toBeNull();
  });

  it("should set labelFocus on SET_LABEL_FOCUS", () => {
    const state = label(undefined, {
      type: SET_LABEL_FOCUS,
      payload: "l1",
    });
    expect(state.labelFocus).toBe("l1");
  });
});
