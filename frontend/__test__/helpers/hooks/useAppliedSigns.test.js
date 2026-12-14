import { renderHook, act } from "@testing-library/react";
import { mockReduxBeforeAll, mockRedux } from "../../helpers/redux";
import { useAppliedSigns } from "../../../helpers/hooks/useAppliedSigns";

jest.mock("react-redux");

describe("useAppliedSigns", () => {
  mockReduxBeforeAll();

  const setup = (appliedSigns) => {
    const dispatch = mockRedux({ sign: { appliedSigns } });
    const { result } = renderHook(() => useAppliedSigns());
    return { dispatch, result };
  };

  it("should return default png fileType, null raw, and merged options when no sign is recorded", () => {
    const { result } = setup([]);
    const applied = result.current.getAppliedSign({
      stageId: 1,
      id: "block-1",
      taskId: 99,
      options: { length: 10 },
    });

    expect(applied.fileType).toBe("png");
    expect(applied.raw).toBeNull();
    expect(applied.options).toEqual({ length: 10 });
  });

  it("should return svg+xml fileType and the recorded raw for an svg sign", () => {
    const { result } = setup([
      { blockid: "block-1", obj: { file_type: "svg", raw: "<svg/>" } },
    ]);
    const applied = result.current.getAppliedSign({
      stageId: 1,
      id: "block-1",
      taskId: 99,
      options: {},
    });

    expect(applied.fileType).toBe("svg+xml");
    expect(applied.raw).toBe("<svg/>");
  });

  it("should not dispatch and return undefined when the field is read only", () => {
    const { dispatch, result } = setup([]);
    const applied = result.current.getAppliedSign({
      stageId: 1,
      id: "block-1",
      taskId: 99,
      options: { read_only: true },
    });

    const errorMessage = applied.updateSign({ category: "default" });

    expect(errorMessage).toBeUndefined();
    expect(dispatch).not.toHaveBeenCalled();
  });

  it("should dispatch with the signObj and return no error for a passing textfield value", () => {
    const { dispatch, result } = setup([]);
    const applied = result.current.getAppliedSign({
      stageId: 1,
      id: "block-1",
      taskId: 99,
      options: { length: 20 },
    });

    let errorMessage;
    act(() => {
      errorMessage = applied.updateSign({ category: "textfield", raw: "abc" });
    });

    expect(errorMessage).toBe("");
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          stageid: 1,
          blockid: "block-1",
          taskId: 99,
          signObj: { category: "textfield", raw: "abc" },
        }),
      }),
    );
  });

  it("should dispatch with signObj null and a length-exceed message when the value is too long", () => {
    const { dispatch, result } = setup([]);
    const applied = result.current.getAppliedSign({
      stageId: 1,
      id: "block-1",
      taskId: 99,
      options: { length: 2 },
    });

    let errorMessage;
    act(() => {
      errorMessage = applied.updateSign({
        category: "textfield",
        raw: "abcdef",
      });
    });

    expect(errorMessage).toBe("textfield_error_length");
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ signObj: null }),
      }),
    );
  });

  it("should keep signObj even when invalid if the sign already has recorded options", () => {
    const { dispatch, result } = setup([
      { blockid: "block-1", options: { existing: true } },
    ]);
    const applied = result.current.getAppliedSign({
      stageId: 1,
      id: "block-1",
      taskId: 99,
      options: { length: 2 },
    });

    const invalidSignObj = { category: "textfield", raw: "abcdef" };
    act(() => {
      applied.updateSign(invalidSignObj);
    });

    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ signObj: invalidSignObj }),
      }),
    );
  });

  it("should pass for a non-textfield category regardless of content", () => {
    const { dispatch, result } = setup([]);
    const applied = result.current.getAppliedSign({
      stageId: 1,
      id: "block-1",
      taskId: 99,
      options: {},
    });

    let errorMessage;
    act(() => {
      errorMessage = applied.updateSign({ category: "signature" });
    });

    expect(errorMessage).toBe("");
    expect(dispatch).toHaveBeenCalled();
  });
});
