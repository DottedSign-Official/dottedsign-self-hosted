const mockGet = jest.fn();
jest.mock("js-cookie", () => ({
  get: (...args) => mockGet(...args),
}));

const mockSetTokenCookies = jest.fn();
jest.mock("../../helpers/cookies", () => ({
  setTokenCookies: (...args) => mockSetTokenCookies(...args),
}));

const mockGetAPIHost = jest.fn(() => "https://api.example.com");
jest.mock("../../helpers/getAPIHost", () => ({
  __esModule: true,
  default: (...args) => mockGetAPIHost(...args),
}));

const mockWithCSRFToken = jest.fn((opts) => ({ ...opts, csrfApplied: true }));
jest.mock("../../helpers/csrf/client", () => ({
  withCSRFToken: (...args) => mockWithCSRFToken(...args),
}));

jest.mock("next/config", () => () => ({
  publicRuntimeConfig: { NODE_ENV: "dev" },
}));

import { invokeApi, withMiddleware } from "../../helpers/apiHelper";

describe("invokeApi", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn();
  });

  afterEach(() => {
    delete global.fetch;
  });

  it("should stringify query params and call fetch for GET requests", async () => {
    global.fetch.mockResolvedValue({
      json: () => Promise.resolve({ ok: true }),
    });

    const result = await invokeApi({
      path: "/foo",
      method: "GET",
      data: { a: 1 },
    });

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringContaining("https://api.example.com/foo?"),
      expect.objectContaining({ method: "GET" }),
    );
    expect(result).toEqual({ ok: true });
  });

  it("should send a JSON body for non-GET requests", async () => {
    global.fetch.mockResolvedValue({
      json: () => Promise.resolve({ ok: true }),
    });

    await invokeApi({ path: "/foo", method: "POST", data: { name: "value" } });

    const [, options] = global.fetch.mock.calls[0];
    expect(JSON.parse(options.body)).toEqual(
      expect.objectContaining({ name: "value", client: "web" }),
    );
  });

  it("should include an Authorization header when accessToken is provided", async () => {
    global.fetch.mockResolvedValue({ json: () => Promise.resolve({}) });

    await invokeApi({
      path: "/foo",
      method: "GET",
      accessToken: "tok123",
      data: {},
    });

    const [, options] = global.fetch.mock.calls[0];
    expect(options.headers.Authorization).toBe("Bearer tok123");
  });

  it("should throw when a request key is not snake_case", () => {
    expect(() =>
      invokeApi({ path: "/foo", method: "POST", data: { badKey: 1 } }),
    ).toThrow(/not in snake_case/);
  });

  it("should call process.env.BACKEND_HOST instead of getAPIHost when isServer is true", async () => {
    const originalBackendHost = process.env.BACKEND_HOST;
    process.env.BACKEND_HOST = "https://backend.internal";
    global.fetch.mockResolvedValue({ json: () => Promise.resolve({}) });

    await invokeApi({ path: "/foo", method: "GET", data: {}, isServer: true });

    expect(global.fetch.mock.calls[0][0]).toContain(
      "https://backend.internal/foo",
    );
    expect(mockGetAPIHost).not.toHaveBeenCalled();

    process.env.BACKEND_HOST = originalBackendHost;
  });

  it("should return {error_code} without refreshing when isServer and the token is expired", async () => {
    global.fetch.mockResolvedValue({
      json: () => Promise.resolve({ error_code: 401001 }),
    });

    const result = await invokeApi({
      path: "/foo",
      method: "GET",
      data: {},
      isServer: true,
    });

    expect(result).toEqual({ error_code: 401001 });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("should return the original response when there is no refresh_token", async () => {
    mockGet.mockReturnValue(undefined);
    global.fetch.mockResolvedValue({
      json: () => Promise.resolve({ error_code: 401001 }),
    });

    const result = await invokeApi({ path: "/foo", method: "GET", data: {} });

    expect(result).toEqual({ error_code: 401001 });
    expect(global.fetch).toHaveBeenCalledTimes(1);
  });

  it("should refresh the token and retry the original request when a refresh_token exists", async () => {
    mockGet.mockImplementation((key) =>
      key === "refresh_token" ? "refresh-abc" : undefined,
    );
    global.fetch
      .mockResolvedValueOnce({
        json: () => Promise.resolve({ error_code: 401001 }),
      })
      .mockResolvedValueOnce({
        json: () =>
          Promise.resolve({
            access_token: "new-token",
            refresh_token: "new-refresh",
            expires_in: 3600,
          }),
      })
      .mockResolvedValueOnce({ json: () => Promise.resolve({ ok: true }) });

    const result = await invokeApi({ path: "/foo", method: "GET", data: {} });

    expect(mockWithCSRFToken).toHaveBeenCalled();
    expect(global.fetch).toHaveBeenNthCalledWith(
      2,
      "/refresh",
      expect.any(Object),
    );
    expect(mockSetTokenCookies).toHaveBeenCalledWith(
      "new-token",
      "new-refresh",
      3600,
    );
    expect(result).toEqual({ ok: true });
  });

  it("should return an error object when fetch rejects", async () => {
    global.fetch.mockRejectedValue(new Error("network down"));

    const result = await invokeApi({ path: "/foo", method: "GET", data: {} });

    expect(result).toEqual({
      error: true,
      error_code: 10000,
      error_message: "network down",
    });
  });
});

describe("withMiddleware", () => {
  it("should format the request, invoke the api, and parse the response", async () => {
    const requestParser = jest.fn((data) => ({ ...data, formatted: true }));
    const responseParser = jest.fn((data) => ({ ...data, parsed: true }));
    const invoke = jest.fn((formattedData) =>
      Promise.resolve({ formattedData }),
    );
    const middleware = withMiddleware(invoke, requestParser, responseParser);

    const result = await middleware({ a: 1 });

    expect(requestParser).toHaveBeenCalledWith({ a: 1 });
    expect(invoke).toHaveBeenCalledWith({ a: 1, formatted: true });
    expect(responseParser).toHaveBeenCalledWith({
      formattedData: { a: 1, formatted: true },
    });
    expect(result).toEqual({
      formattedData: { a: 1, formatted: true },
      parsed: true,
    });
  });
});
