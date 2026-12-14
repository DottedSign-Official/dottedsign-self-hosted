import { loadImage, removeImageColor } from "../../helpers/imageProcessing";

describe("loadImage", () => {
  const originalImage = global.Image;

  afterEach(() => {
    global.Image = originalImage;
  });

  it("should resolve with the image element once it loads", async () => {
    let created;
    global.Image = class {
      constructor() {
        created = this;
      }
    };

    const promise = loadImage("http://example.com/a.png");
    expect(created.src).toBe("http://example.com/a.png");
    created.onload();

    await expect(promise).resolves.toBe(created);
  });

  it("should reject when the image fails to load", async () => {
    let created;
    global.Image = class {
      constructor() {
        created = this;
      }
    };

    const promise = loadImage("bad-src");
    const error = new Error("failed");
    created.onerror(error);

    await expect(promise).rejects.toBe(error);
  });
});

describe("removeImageColor", () => {
  const createContextStub = (initialData) => {
    const state = { data: Uint8ClampedArray.from(initialData) };
    return {
      drawImage: jest.fn(),
      getImageData: jest.fn(() => ({ data: state.data })),
      putImageData: jest.fn((imageData) => {
        state.data = imageData.data;
      }),
      _state: state,
    };
  };

  it("should zero out pixels within threshold of a background color and keep the rest", async () => {
    const context = createContextStub([255, 255, 255, 255, 10, 20, 30, 255]);
    const canvas = { getContext: () => context, width: 0, height: 0 };
    const image = { width: 2, height: 1 };

    await removeImageColor({
      image,
      backgroundColors: [[255, 255, 255]],
      threshold: 1,
      canvas,
    });

    expect(canvas.width).toBe(2);
    expect(canvas.height).toBe(1);
    expect(context.drawImage).toHaveBeenCalledWith(image, 0, 0);
    expect(Array.from(context._state.data.slice(0, 4))).toEqual([0, 0, 0, 0]);
    expect(Array.from(context._state.data.slice(4, 8))).toEqual([
      10, 20, 30, 255,
    ]);
  });

  it("should keep every pixel when no background color is within threshold", async () => {
    const context = createContextStub([200, 0, 0, 255]);
    const canvas = { getContext: () => context, width: 0, height: 0 };

    await removeImageColor({
      image: { width: 1, height: 1 },
      backgroundColors: [[0, 0, 200]],
      threshold: 1,
      canvas,
    });

    expect(Array.from(context._state.data)).toEqual([200, 0, 0, 255]);
  });
});
