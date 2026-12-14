import { findNonSnakeCaseKey } from "../../helpers/validateRequestData";

describe("findNonSnakeCaseKey", () => {
  it("should return null when all keys are snake_case", () => {
    expect(
      findNonSnakeCaseKey({ task_id: 1, nested: { file_name: "a" } }),
    ).toBeNull();
  });

  it("should return the key path for a top-level non-snake_case key", () => {
    expect(findNonSnakeCaseKey({ taskId: 1 })).toBe("taskId");
  });

  it("should return the full key path for a nested non-snake_case key", () => {
    expect(findNonSnakeCaseKey({ task_id: 1, nested: { fileName: "a" } })).toBe(
      "nested -> fileName",
    );
  });

  it("should treat the verify_info bracket keys as valid exceptions", () => {
    expect(
      findNonSnakeCaseKey({
        "verify_info[uuid]": "u",
        "verify_info[verify_data]": "d",
      }),
    ).toBeNull();
  });

  it("should return null for non-object data", () => {
    expect(findNonSnakeCaseKey(null)).toBeNull();
    expect(findNonSnakeCaseKey("string")).toBeNull();
    expect(findNonSnakeCaseKey(42)).toBeNull();
  });

  it("should recurse into array items using numeric indices", () => {
    expect(
      findNonSnakeCaseKey({ items: [{ file_id: 1 }, { badKey: 2 }] }),
    ).toBe("items -> 1 -> badKey");
  });
});
