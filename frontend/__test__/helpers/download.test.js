const mockSaveAs = jest.fn();
jest.mock("file-saver", () => ({
  __esModule: true,
  default: (...args) => mockSaveAs(...args),
}));

import downloadFromUrl, {
  downloadFromBlob,
  appendExtension,
} from "../../helpers/download";

const flushPromises = () => new Promise((resolve) => setTimeout(resolve, 0));

describe("downloadFromUrl", () => {
  const originalWindowOpen = window.open;

  afterEach(() => {
    window.open = originalWindowOpen;
    jest.clearAllMocks();
    delete global.fetch;
  });

  it("should open the url in a new tab on mobile", () => {
    window.open = jest.fn();
    downloadFromUrl(true, "http://x/y.pdf", "file", false);
    expect(window.open).toHaveBeenCalledWith(
      "http://x/y.pdf",
      "_blank",
      "file",
    );
  });

  it("should fetch and save as pdf on desktop when it is not an envelope", async () => {
    const blob = new Blob(["data"]);
    global.fetch = jest.fn().mockResolvedValue({
      blob: () => Promise.resolve(blob),
    });

    downloadFromUrl(false, "http://x/y.pdf", "file", false);
    await flushPromises();

    expect(mockSaveAs).toHaveBeenCalledWith(blob, "file.pdf");
  });

  it("should fetch and save as zip on desktop when it is an envelope", async () => {
    const blob = new Blob(["data"]);
    global.fetch = jest.fn().mockResolvedValue({
      blob: () => Promise.resolve(blob),
    });

    downloadFromUrl(false, "http://x/y.zip", "file", true);
    await flushPromises();

    expect(mockSaveAs).toHaveBeenCalledWith(blob, "file.zip");
  });
});

describe("downloadFromBlob", () => {
  const originalCreateObjectURLDescriptor = Object.getOwnPropertyDescriptor(
    global.URL,
    "createObjectURL",
  );

  beforeEach(() => {
    if (!global.URL.createObjectURL) {
      Object.defineProperty(global.URL, "createObjectURL", {
        configurable: true,
        writable: true,
        value: () => "blob:fake-url",
      });
    }
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (originalCreateObjectURLDescriptor) {
      Object.defineProperty(
        global.URL,
        "createObjectURL",
        originalCreateObjectURLDescriptor,
      );
    } else {
      delete global.URL.createObjectURL;
    }
  });

  it("should create a temporary link and click it on mobile", () => {
    const blob = new Blob(["data"]);
    jest.spyOn(URL, "createObjectURL").mockReturnValue("blob:fake-url");
    const clickSpy = jest
      .spyOn(HTMLAnchorElement.prototype, "click")
      .mockImplementation(() => {});

    downloadFromBlob(true, blob, "file.pdf");

    expect(clickSpy).toHaveBeenCalled();
  });

  it("should save the blob directly on desktop", () => {
    const blob = new Blob(["data"]);
    downloadFromBlob(false, blob, "file.pdf");
    expect(mockSaveAs).toHaveBeenCalledWith(blob, "file.pdf");
  });
});

describe("appendExtension", () => {
  it("should append .7z when mimeType is 7z-compressed and the filename lacks it", () => {
    expect(appendExtension("archive", "application/x-7z-compressed")).toBe(
      "archive.7z",
    );
  });

  it("should not duplicate the .7z extension", () => {
    expect(appendExtension("archive.7z", "application/x-7z-compressed")).toBe(
      "archive.7z",
    );
  });

  it("should leave the filename unchanged for other mime types", () => {
    expect(appendExtension("file.pdf", "application/pdf")).toBe("file.pdf");
  });
});
