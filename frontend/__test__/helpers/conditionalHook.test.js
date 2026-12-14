import { renderHook, act } from "@testing-library/react";
import { mockReduxBeforeAll, mockRedux } from "../helpers/redux";
import {
  useConditionalChecks,
  useFieldAction,
} from "../../helpers/conditionalHook";

jest.mock("react-redux");

describe("useConditionalChecks", () => {
  it("should collect conditional_object_id from all stages field_object_actions", () => {
    const stages = [
      {
        field_object_actions: [{ conditional_object_id: "f1" }],
      },
      {
        field_object_actions: [{ conditional_object_id: "f2" }],
      },
    ];
    const { result } = renderHook(() => useConditionalChecks(stages));

    expect(result.current.checkConditionalDepend({ id: "f1" })).toBe(true);
    expect(result.current.checkConditionalDepend({ id: "f2" })).toBe(true);
    expect(result.current.checkConditionalDepend({ id: "f3" })).toBe(false);
  });

  it("should match on field_group_object_id as well as id", () => {
    const stages = [
      { field_object_actions: [{ conditional_object_id: "g1" }] },
    ];
    const { result } = renderHook(() => useConditionalChecks(stages));

    expect(
      result.current.checkConditionalDepend({ field_group_object_id: "g1" }),
    ).toBe(true);
  });

  it("should handle stages without field_object_actions", () => {
    const stages = [{}];
    const { result } = renderHook(() => useConditionalChecks(stages));

    expect(result.current.checkConditionalDepend({ id: "anything" })).toBe(
      false,
    );
  });
});

describe("useFieldAction", () => {
  mockReduxBeforeAll();

  const baseState = {
    sign: {
      appliedFieldAction: {},
      appliedFieldGroupAction: {},
      taskBlocks: [],
    },
    auth: { isEmbedded: false },
  };

  it("should no-op when isEmbedded is true", () => {
    const dispatch = mockRedux({
      sign: baseState.sign,
      auth: { isEmbedded: true },
    });
    const { result } = renderHook(() => useFieldAction());

    act(() => {
      result.current.onApplyFieldChange(
        { id: "b1", field_object_actions: [] },
        { raw: true },
      );
    });

    expect(dispatch).not.toHaveBeenCalled();
  });

  it("should no-op when block has no matching appliedFieldAction entry", () => {
    const dispatch = mockRedux(baseState);
    const { result } = renderHook(() => useFieldAction());

    act(() => {
      result.current.onApplyFieldChange(
        { id: "unknown", field_object_actions: [] },
        { raw: true },
      );
    });

    expect(dispatch).not.toHaveBeenCalled();
  });

  it("should dispatch field updates when toggling a conditional field", () => {
    const dispatch = mockRedux({
      sign: {
        appliedFieldAction: {
          b1: {
            show: false,
            value: null,
            field_type: "checkbox",
            field_object_actions: [],
          },
          f1: {
            show: false,
            value: null,
            field_type: "textfield",
            field_object_actions: [],
          },
        },
        appliedFieldGroupAction: {},
        taskBlocks: [],
      },
      auth: { isEmbedded: false },
    });
    const { result } = renderHook(() => useFieldAction());

    act(() => {
      result.current.onApplyFieldChange(
        {
          id: "b1",
          field_object_actions: [
            { conditional_type: "field_setting", conditional_object_id: "f1" },
          ],
        },
        { raw: true },
      );
    });

    const call = dispatch.mock.calls[0][0];
    expect(call.payload.b1.value).toBe(true);
    expect(call.payload.f1.show).toBe(true);
  });

  it("should dispatch group updates when a field_setting_group action is present", () => {
    const dispatch = mockRedux({
      sign: {
        appliedFieldAction: {
          b1: {
            show: false,
            value: null,
            field_type: "checkbox",
            field_object_actions: [],
          },
        },
        appliedFieldGroupAction: {
          grp1: { items: ["b1"] },
        },
        taskBlocks: [],
      },
      auth: { isEmbedded: false },
    });
    const { result } = renderHook(() => useFieldAction());

    act(() => {
      result.current.onApplyFieldChange(
        {
          id: "b1",
          field_object_actions: [
            {
              conditional_type: "field_setting_group",
              conditional_object_id: "grp1",
            },
          ],
        },
        { raw: true },
      );
    });

    const groupDispatchCall = dispatch.mock.calls.find(
      (call) => call[0].payload?.grp1,
    );
    expect(groupDispatchCall).toBeDefined();
  });

  it("should deselect other radio buttons in the same group", () => {
    const dispatch = mockRedux({
      sign: {
        appliedFieldAction: {
          b1: {
            show: true,
            value: null,
            field_type: "checkbox",
            field_object_actions: [],
          },
          b2: {
            show: true,
            value: null,
            field_type: "checkbox",
            field_object_actions: [
              {
                conditional_type: "field_setting",
                conditional_object_id: "f2",
              },
            ],
          },
          f2: {
            show: true,
            value: null,
            field_type: "textfield",
            field_object_actions: [],
          },
        },
        appliedFieldGroupAction: {},
        taskBlocks: [
          {
            isMyTurn: true,
            blocks: [
              { id: "b1", field_group_object_id: "grp1" },
              {
                id: "b2",
                field_group_object_id: "grp1",
                field_object_actions: [
                  {
                    conditional_type: "field_setting",
                    conditional_object_id: "f2",
                  },
                ],
              },
            ],
          },
        ],
      },
      auth: { isEmbedded: false },
    });
    const { result } = renderHook(() => useFieldAction());

    act(() => {
      result.current.onApplyFieldChange(
        {
          id: "b1",
          field_group_object_id: "grp1",
          type: "checkbox",
          style: 1,
          field_object_actions: [],
        },
        { raw: true },
      );
    });

    const fieldDispatchCall = dispatch.mock.calls.find(
      (call) => call[0].payload?.f2,
    );
    expect(fieldDispatchCall[0].payload.f2.show).toBe(false);
  });
});
