const shortenLink = require("../../apis/shortenLink");

const mockTarget = (target_url) => {
  global.fetch = jest.fn().mockResolvedValue({
    json: () => Promise.resolve({ data: { target_url } }),
  });
};

describe("shortenLink", () => {
  beforeEach(() => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
    delete global.fetch;
  });

  it("should keep path, query and hash of a site url", async () => {
    mockTarget("https://sign.example.com/en/mobile-sign-panel?a=1#top");

    await expect(shortenLink({ data: "uuid" })).resolves.toBe(
      "/en/mobile-sign-panel?a=1#top",
    );
  });

  it("should not redirect to an external host", async () => {
    mockTarget("https://evil.example.com/login");

    await expect(shortenLink({ data: "uuid" })).resolves.toBe("/login");
  });

  it("should not produce a protocol-relative path", async () => {
    mockTarget("https://sign.example.com//evil.example.com/login");

    await expect(shortenLink({ data: "uuid" })).resolves.toBe(
      "/evil.example.com/login",
    );
  });

  it.each(["foo:/\\evil.example.com", "javascript:alert(1)"])(
    "should fall back to 404 for non-http target %s",
    async (target) => {
      mockTarget(target);

      await expect(shortenLink({ data: "uuid" })).resolves.toBe("/404");
    },
  );

  it("should fall back to 404 when target_url is missing", async () => {
    mockTarget(undefined);

    await expect(shortenLink({ data: "uuid" })).resolves.toBe("/404");
  });

  it("should fall back to 404 when lookup fails", async () => {
    global.fetch = jest.fn().mockRejectedValue(new Error("network"));

    await expect(shortenLink({ data: "uuid" })).resolves.toBe("/404");
  });
});
