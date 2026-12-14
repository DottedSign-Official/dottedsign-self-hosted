const revokeToken = require("../../apis/revokeToken");

describe("revokeToken", () => {
  const env = process.env;

  beforeEach(() => {
    process.env = {
      ...env,
      BACKEND_HOST: "http://backend",
      AUTH_CLIENT_ID: "client-id",
      AUTH_CLIENT_SECRET: "client-secret",
    };
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    jest.spyOn(console, "warn").mockImplementation(() => {});
  });

  afterEach(() => {
    process.env = env;
    delete global.fetch;
    jest.restoreAllMocks();
  });

  it("should revoke the refresh token with client credentials", async () => {
    await revokeToken("refresh-1");

    expect(global.fetch).toHaveBeenCalledWith(
      "http://backend/oauth/revoke",
      expect.objectContaining({ method: "POST" }),
    );
    expect(JSON.parse(global.fetch.mock.calls[0][1].body)).toEqual({
      token: "refresh-1",
      token_type_hint: "refresh_token",
      client_id: "client-id",
      client_secret: "client-secret",
    });
  });

  it("should skip the request without a refresh token", async () => {
    await revokeToken(undefined);

    expect(global.fetch).not.toHaveBeenCalled();
  });

  it("should warn when the backend rejects the revoke", async () => {
    global.fetch.mockResolvedValue({ ok: false, status: 403 });

    await revokeToken("refresh-1");

    expect(console.warn).toHaveBeenCalledWith(
      new Error("Token revocation failed with status 403"),
    );
  });

  it("should not throw when the backend is unreachable", async () => {
    global.fetch.mockRejectedValue(new Error("network"));

    await expect(revokeToken("refresh-1")).resolves.toBeUndefined();
  });
});
