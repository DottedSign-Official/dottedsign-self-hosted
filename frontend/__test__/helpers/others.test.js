const mockGetDocument = jest.fn();
jest.mock("../../helpers/react-pdf", () => ({
  pdfjs: { getDocument: (...args) => mockGetDocument(...args) },
}));

import {
  isExist,
  getPdfDocDataURL,
  getDocFile,
  getDoc,
  getPDFPageNum,
  formatFileSize,
  orderBy,
  timeoutPromise,
} from "../../helpers/others";

describe("isExist", () => {
  it.each([
    ["", false],
    [null, false],
    [undefined, false],
    ["undefined", false],
    ["value", true],
    [0, true],
    [false, true],
  ])("should return %s for isExist(%p)", (value, expected) => {
    expect(isExist(value)).toBe(expected);
  });
});

describe("getPdfDocDataURL", () => {
  const originalCreateObjectURL = global.URL.createObjectURL;

  afterEach(() => {
    global.URL.createObjectURL = originalCreateObjectURL;
  });

  it("should return a data url built from doc.getData()", async () => {
    global.URL.createObjectURL = jest.fn(() => "blob:url");
    const doc = {
      getData: jest.fn().mockResolvedValue(new Uint8Array([1, 2])),
    };

    const result = await getPdfDocDataURL(doc);
    expect(result).toBe("blob:url");
  });

  it("should return null when getData throws", async () => {
    const doc = { getData: jest.fn().mockRejectedValue(new Error("fail")) };
    const result = await getPdfDocDataURL(doc);
    expect(result).toBeNull();
  });
});

describe("getDocFile", () => {
  it("should build a File from doc.getData() with default file name", async () => {
    const doc = { getData: jest.fn().mockResolvedValue(new Uint8Array([1])) };
    const file = await getDocFile(doc);
    expect(file.name).toBe("document.pdf");
    expect(file.type).toBe("application/pdf");
  });

  it("should build a File with the given file name", async () => {
    const doc = { getData: jest.fn().mockResolvedValue(new Uint8Array([1])) };
    const file = await getDocFile(doc, "custom.pdf");
    expect(file.name).toBe("custom.pdf");
  });

  it("should return null when getData throws", async () => {
    const doc = { getData: jest.fn().mockRejectedValue(new Error("fail")) };
    const result = await getDocFile(doc);
    expect(result).toBeNull();
  });
});

describe("getDoc", () => {
  it("should resolve the loaded pdf document", async () => {
    mockGetDocument.mockReturnValue({
      promise: Promise.resolve({ numPages: 3 }),
    });
    const doc = await getDoc("http://file.pdf");
    expect(doc).toEqual({ numPages: 3 });
  });

  it("should return null when loading fails", async () => {
    mockGetDocument.mockReturnValue({
      promise: Promise.reject(new Error("fail")),
    });
    const doc = await getDoc("http://file.pdf");
    expect(doc).toBeNull();
  });
});

describe("getPDFPageNum", () => {
  it("should return numPages when the document loads", async () => {
    mockGetDocument.mockReturnValue({
      promise: Promise.resolve({
        _pdfInfo: { numPages: 5 },
        destroy: jest.fn(),
      }),
    });
    const result = await getPDFPageNum("http://file.pdf");
    expect(result).toBe(5);
  });

  it("should return null when the document fails to load", async () => {
    mockGetDocument.mockReturnValue({
      promise: Promise.reject(new Error("fail")),
    });
    const result = await getPDFPageNum("http://file.pdf");
    expect(result).toBeNull();
  });
});

describe("formatFileSize", () => {
  it("should format bytes to MB rounded to 2 decimals", () => {
    expect(formatFileSize(1024 * 1024)).toBe("1 MB");
  });

  it("should round up fractional MB", () => {
    expect(formatFileSize(1024 * 1024 * 1.005)).toBe("1.01 MB");
  });

  it("should format 0 bytes as 0 MB", () => {
    expect(formatFileSize(0)).toBe("0 MB");
  });
});

describe("orderBy", () => {
  const list = [{ name: "banana" }, { name: "Apple" }, { name: "cherry" }];

  it("should sort ascending case-insensitively by key", () => {
    const result = orderBy({ list, key: "name", direction: "asc" });
    expect(result.map((i) => i.name)).toEqual(["Apple", "banana", "cherry"]);
  });

  it("should sort descending by key", () => {
    const result = orderBy({ list, key: "name", direction: "desc" });
    expect(result.map((i) => i.name)).toEqual(["cherry", "banana", "Apple"]);
  });

  it("should not mutate the original list", () => {
    const original = [...list];
    orderBy({ list, key: "name", direction: "asc" });
    expect(list).toEqual(original);
  });

  it("should not throw when some items have a falsy key value", () => {
    const withEmpty = [{ name: "b" }, { name: "" }, { name: "a" }];
    const result = orderBy({ list: withEmpty, key: "name", direction: "asc" });
    expect(result).toHaveLength(3);
    expect(result.map((i) => i.name).sort()).toEqual(["", "a", "b"]);
  });
});

describe("timeoutPromise", () => {
  it("should resolve with parsed json data when promise resolves before timeout", async () => {
    const fakeResponse = { json: () => Promise.resolve({ ok: true }) };
    const result = await timeoutPromise(1000, Promise.resolve(fakeResponse));
    expect(result).toEqual({ data: { ok: true } });
  });

  it("should reject when the wrapped promise rejects", async () => {
    await expect(
      timeoutPromise(1000, Promise.reject(new Error("network fail"))),
    ).rejects.toEqual({ error: true });
  });

  it("should reject when the timeout elapses first", async () => {
    jest.useFakeTimers();
    const neverResolves = new Promise(() => {});
    const pending = timeoutPromise(100, neverResolves);
    const assertion = expect(pending).rejects.toEqual({ error: true });
    jest.advanceTimersByTime(100);
    await assertion;
    jest.useRealTimers();
  });
});
