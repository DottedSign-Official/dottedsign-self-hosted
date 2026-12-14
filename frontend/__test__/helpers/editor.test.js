import {
  hasEditor,
  isEditorAssigneOnly,
  checkEditing,
} from "../../helpers/editor";

describe("hasEditor", () => {
  it("should return true when at least one assignee is an editor", () => {
    expect(hasEditor([{ stage_type: "sign" }, { stage_type: "edit" }])).toBe(
      true,
    );
  });

  it("should return false when no assignee is an editor", () => {
    expect(hasEditor([{ stage_type: "sign" }])).toBe(false);
  });
});

describe("isEditorAssigneOnly", () => {
  it("should return true when every assignee is an editor", () => {
    expect(
      isEditorAssigneOnly([{ stage_type: "edit" }, { stage_type: "edit" }]),
    ).toBe(true);
  });

  it("should return false when at least one assignee is not an editor", () => {
    expect(
      isEditorAssigneOnly([{ stage_type: "edit" }, { stage_type: "sign" }]),
    ).toBe(false);
  });
});

describe("checkEditing", () => {
  it("should return false when has_order is falsy", () => {
    expect(
      checkEditing(false, [{ status: "processing", stage_type: "edit" }]),
    ).toBe(false);
  });

  it("should return true when a processing editor stage exists", () => {
    expect(
      checkEditing(true, [{ status: "processing", stage_type: "edit" }]),
    ).toBe(true);
  });

  it("should return false when no stage is a processing editor stage", () => {
    expect(
      checkEditing(true, [
        { status: "signed", stage_type: "edit" },
        { status: "processing", stage_type: "sign" },
      ]),
    ).toBe(false);
  });
});
