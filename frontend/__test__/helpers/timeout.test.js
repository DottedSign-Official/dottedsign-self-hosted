import {
  calculateUploadTimeout,
  calculateMergeTimeout,
} from "../../helpers/timeout";

describe("calculateUploadTimeout", () => {
  it("should combine base, per-file, and per-mb timeouts", () => {
    const files = [{ size: 1024 * 1024 }, { file: { size: 2 * 1024 * 1024 } }];

    expect(calculateUploadTimeout(files)).toBe(41000);
  });

  it("should cap the timeout at maxTimeout", () => {
    const files = Array.from({ length: 1000 }, () => ({
      size: 10 * 1024 * 1024,
    }));
    expect(calculateUploadTimeout(files)).toBe(300000);
  });

  it("should return the base timeout for an empty file list", () => {
    expect(calculateUploadTimeout([])).toBe(15000);
  });

  it("should read file size from file_size when size and file.size are absent", () => {
    const files = [{ file_size: 1024 * 1024 }];

    expect(calculateUploadTimeout(files)).toBe(27000);
  });
});

describe("calculateMergeTimeout", () => {
  it("should use the merge operation config", () => {
    const files = [{ file_size: 1024 * 1024 }];

    expect(calculateMergeTimeout(files)).toBe(33000);
  });
});
