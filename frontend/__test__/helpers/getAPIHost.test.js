import getAPIHost from "../../helpers/getAPIHost";

describe("getAPIHost", () => {
  const originalEnv = process.env.NEXT_PUBLIC_API_HOST;

  afterEach(() => {
    process.env.NEXT_PUBLIC_API_HOST = originalEnv;
  });

  it("should return NEXT_PUBLIC_API_HOST when it is set", () => {
    process.env.NEXT_PUBLIC_API_HOST = "https://configured.example.com";
    expect(getAPIHost()).toBe("https://configured.example.com");
  });

  it("should fall back to window.location.origin when the env var is unset", () => {
    delete process.env.NEXT_PUBLIC_API_HOST;
    expect(getAPIHost()).toBe(window.location.origin);
  });
});
