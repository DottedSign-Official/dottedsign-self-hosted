import { getFieldsGroups } from "../../helpers/fieldsGroup";

describe("getFieldsGroups", () => {
  it("should return an empty object when there are no field groups", () => {
    const result = getFieldsGroups({
      task: { blocks: [], fieldGroups: undefined, order: 1 },
      isStageEditable: true,
    });
    expect(result).toEqual({});
  });

  it("should build a group entry with coord taken from its single block", () => {
    const task = {
      order: 2,
      blocks: [
        {
          field_group_object_id: "g1",
          page: 1,
          coord: [0, 0, 10, 10],
          options: {},
        },
      ],
      fieldGroups: [
        {
          field_group_object_id: "g1",
          options: { force: true },
          action_info: { show: true },
        },
      ],
    };

    const result = getFieldsGroups({ task, isStageEditable: true });

    expect(result.g1).toEqual({
      groupId: "g1",
      order: 2,
      page: 1,
      isRequired: true,
      isEditable: true,
      action_info: { show: true },
      coord: [0, 0, 10, 10],
    });
  });

  it("should merge coords across multiple blocks in the same group", () => {
    const task = {
      order: 1,
      blocks: [
        {
          field_group_object_id: "g1",
          page: 1,
          coord: [5, 5, 15, 15],
          options: {},
        },
        {
          field_group_object_id: "g1",
          page: 1,
          coord: [0, 0, 10, 20],
          options: {},
        },
      ],
      fieldGroups: [{ field_group_object_id: "g1", options: { force: false } }],
    };

    const result = getFieldsGroups({ task, isStageEditable: true });

    expect(result.g1.coord).toEqual([0, 0, 15, 20]);
  });

  it("should skip blocks whose group id is not registered", () => {
    const task = {
      order: 1,
      blocks: [
        {
          field_group_object_id: "unknown",
          page: 1,
          coord: [0, 0, 1, 1],
          options: {},
        },
      ],
      fieldGroups: [{ field_group_object_id: "g1", options: {} }],
    };

    const result = getFieldsGroups({ task, isStageEditable: true });

    expect(result.g1.coord).toBeNull();
  });

  it("should mark a field not editable when the block is read only or the stage is not editable", () => {
    const task = {
      order: 1,
      blocks: [
        {
          field_group_object_id: "g1",
          page: 1,
          coord: [0, 0, 1, 1],
          options: { read_only: true },
        },
      ],
      fieldGroups: [{ field_group_object_id: "g1", options: {} }],
    };

    const readOnlyResult = getFieldsGroups({ task, isStageEditable: true });
    expect(readOnlyResult.g1.isEditable).toBe(false);

    task.blocks[0].options = {};
    const notEditableStageResult = getFieldsGroups({
      task,
      isStageEditable: false,
    });
    expect(notEditableStageResult.g1.isEditable).toBe(false);
  });

  it("should propagate taskId onto the group and its coord entries when present", () => {
    const task = {
      order: 1,
      blocks: [
        {
          field_group_object_id: "g1",
          page: 1,
          coord: [0, 0, 1, 1],
          options: {},
        },
      ],
      fieldGroups: [
        { field_group_object_id: "g1", options: {}, taskId: "task-9" },
      ],
    };

    const result = getFieldsGroups({ task, isStageEditable: true });

    expect(result.g1.taskId).toBe("task-9");
  });
});
