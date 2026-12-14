import {
  coordsAdjust,
  coord2Styles,
  getNewCoord,
  getMyCoord,
  getPdfCoord,
  getScaler,
  getFieldCoord,
  getFieldCoordOffset,
} from "../../helpers/coord2Styles";

const identityViewport = {
  transform: [1, 0, 0, 1, 0, 0],
  width: 200,
  height: 300,
};

describe("coordsAdjust", () => {
  it("should clamp left/top when coords go below 0", () => {
    const result = coordsAdjust([-10, -5, 40, 45], { width: 200, height: 200 });
    expect(result[0]).toBe(0);
    expect(result[2]).toBe(50);
    expect(result[1]).toBe(0);
    expect(result[3]).toBe(50);
  });

  it("should clamp right/bottom when coords exceed viewport size", () => {
    const result = coordsAdjust([180, 180, 220, 220], {
      width: 200,
      height: 200,
    });
    expect(result[2]).toBe(200);
    expect(result[0]).toBe(160);
    expect(result[3]).toBe(200);
    expect(result[1]).toBe(160);
  });

  it("should return coords unchanged when already within bounds", () => {
    const result = coordsAdjust([10, 10, 50, 50], { width: 200, height: 200 });
    expect(result).toEqual([10, 10, 50, 50]);
  });
});

describe("coord2Styles", () => {
  it("should return zeroed absolute style when viewport is missing", () => {
    const result = coord2Styles([10, 10, 50, 50], null);
    expect(result).toEqual({
      position: "absolute",
      left: "0",
      top: "0",
      width: "0",
      height: "0",
    });
  });

  it("should compute style from coords and viewport", () => {
    const result = coord2Styles([10, 20, 60, 80], { height: 100 });
    expect(result).toEqual({
      position: "absolute",
      left: "10px",
      top: "20px",
      width: "50px",
      height: "60px",
    });
  });
});

describe("getNewCoord", () => {
  it("should apply forward matrix transform on identity viewport", () => {
    const result = getNewCoord([10, 20], identityViewport, 1);
    expect(result).toEqual([10, 20]);
  });

  it("should apply inverse matrix transform on identity viewport", () => {
    const result = getNewCoord([10, 20], identityViewport, -1);
    expect(result).toEqual([10, 20]);
  });
});

describe("getMyCoord", () => {
  it("should convert pdf coord to my coord with no rotation", () => {
    const result = getMyCoord([10, 20, 60, 80], identityViewport, 0);
    expect(result).toEqual([10, 280, 60, 340]);
  });

  it("should handle 90 degree rotation", () => {
    const result = getMyCoord([10, 20, 60, 80], identityViewport, 90);
    expect(result).toHaveLength(4);
  });

  it("should handle 180 degree rotation", () => {
    const result = getMyCoord([10, 20, 60, 80], identityViewport, 180);
    expect(result).toHaveLength(4);
  });

  it("should handle 270 degree rotation", () => {
    const result = getMyCoord([10, 20, 60, 80], identityViewport, 270);
    expect(result).toHaveLength(4);
  });

  it("should handle -90 degree rotation same as 270", () => {
    const a = getMyCoord([10, 20, 60, 80], identityViewport, 270);
    const b = getMyCoord([10, 20, 60, 80], identityViewport, -90);
    expect(b).toEqual(a);
  });
});

describe("getPdfCoord", () => {
  it("should convert my coord to pdf coord with no rotation", () => {
    const result = getPdfCoord([10, 20, 60, 80], identityViewport, 0);
    expect(result).toHaveLength(4);
  });

  it("should handle 90 degree rotation", () => {
    const result = getPdfCoord([10, 20, 60, 80], identityViewport, 90);
    expect(result).toHaveLength(4);
  });

  it("should handle 180 degree rotation", () => {
    const result = getPdfCoord([10, 20, 60, 80], identityViewport, 180);
    expect(result).toHaveLength(4);
  });

  it("should handle 270 degree rotation", () => {
    const result = getPdfCoord([10, 20, 60, 80], identityViewport, 270);
    expect(result).toHaveLength(4);
  });
});

describe("getScaler", () => {
  it("should return 1 when viewport is missing", () => {
    expect(getScaler(500, null, 1)).toBe(1);
  });

  it("should compute scale from container width and viewport width", () => {
    expect(getScaler(400, { width: 200 }, 1)).toBe(2);
  });

  it("should apply zoomLevel multiplier", () => {
    expect(getScaler(400, { width: 200 }, 2)).toBe(4);
  });
});

describe("getFieldCoord", () => {
  it("should build a 50x50 coord box for checkbox panel type", () => {
    const result = getFieldCoord({
      panelType: "checkbox",
      x: 10,
      y: 20,
      heightContainer: 100,
    });
    expect(result).toEqual([10, 30, 60, 80]);
  });

  it("should build a 50x50 coord box for radioGroup panel type", () => {
    const result = getFieldCoord({
      panelType: "radioGroup",
      x: 0,
      y: 0,
      heightContainer: 100,
    });
    expect(result).toEqual([0, 50, 50, 100]);
  });

  it("should build a 180-wide coord box for default panel type", () => {
    const result = getFieldCoord({
      panelType: "textfield",
      x: 10,
      y: 20,
      heightContainer: 100,
    });
    expect(result).toEqual([10, 30, 190, 80]);
  });
});

describe("getFieldCoordOffset", () => {
  it("should offset y coordinates by -60", () => {
    const result = getFieldCoordOffset([10, 100, 60, 150]);
    expect(result).toEqual([10, 40, 60, 90]);
  });
});
