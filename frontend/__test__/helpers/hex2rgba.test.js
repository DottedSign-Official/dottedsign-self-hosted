import hexToRgbA, { hexToRgbArray } from "../../helpers/hex2rgba";

describe("hexToRgbArray", () => {
  it("should convert a 6-digit hex color into an rgb array", () => {
    expect(hexToRgbArray("#ff0000")).toEqual([255, 0, 0]);
    expect(hexToRgbArray("#00ff80")).toEqual([0, 255, 128]);
  });

  it("should work without the leading hash", () => {
    expect(hexToRgbArray("0000ff")).toEqual([0, 0, 255]);
  });
});

describe("hexToRgbA", () => {
  it("should convert a 6-digit hex color into an rgba string with the given opacity", () => {
    expect(hexToRgbA("#ff0000", 0.5)).toBe("rgba(255,0,0,0.5)");
  });

  it("should expand a 3-digit shorthand hex color", () => {
    expect(hexToRgbA("#f00", 1)).toBe("rgba(255,0,0,1)");
  });

  it("should return the original value when it is not a valid hex color", () => {
    expect(hexToRgbA("not-a-color", 0.5)).toBe("not-a-color");
  });
});
