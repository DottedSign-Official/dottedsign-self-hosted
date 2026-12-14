import { getRenderPage } from "../../helpers/getRenderPage";

describe("getRenderPage", () => {
  it("should return an empty array when viewable_source_files is empty", () => {
    expect(
      getRenderPage({ viewable_source_files: [], files: [{ pages: 1 }] }),
    ).toEqual([]);
  });

  it("should return an empty array when files is empty", () => {
    expect(getRenderPage({ viewable_source_files: ["f1"], files: [] })).toEqual(
      [],
    );
  });

  it("should return the render range for a single visible file matched by string uid", () => {
    const result = getRenderPage({
      viewable_source_files: ["f1"],
      files: [{ uid: "f1", pages: 3 }],
    });
    expect(result).toEqual([1, 2, 3]);
  });

  it("should offset the render range by preceding invisible files", () => {
    const result = getRenderPage({
      viewable_source_files: ["f2"],
      files: [
        { file_object_id: "f1", page_count: 2 },
        { file_object_id: "f2", page_count: 2 },
      ],
    });
    expect(result).toEqual([3, 4]);
  });

  it("should require accessible to be true when matched by object entries", () => {
    const visibleResult = getRenderPage({
      viewable_source_files: [{ file_object_id: "f1", accessible: true }],
      files: [{ file_object_id: "f1", pages: 2 }],
    });
    expect(visibleResult).toEqual([1, 2]);

    const hiddenResult = getRenderPage({
      viewable_source_files: [{ file_object_id: "f1", accessible: false }],
      files: [{ file_object_id: "f1", pages: 2 }],
    });
    expect(hiddenResult).toEqual([]);
  });

  it("should combine multiple visible files into a continuous range", () => {
    const result = getRenderPage({
      viewable_source_files: ["f1", "f2"],
      files: [
        { uid: "f1", pages: 2 },
        { uid: "f2", pages: 1 },
      ],
    });
    expect(result).toEqual([1, 2, 3]);
  });
});
