const mockGet = jest.fn();
const mockRemove = jest.fn();
jest.mock("js-cookie", () => ({
  get: (...args) => mockGet(...args),
  set: jest.fn(),
  remove: (...args) => mockRemove(...args),
}));

import { onLogout } from "../../helpers/auth";

describe("onLogout", () => {
  const { location } = window;

  beforeAll(() => {
    delete window.location;
    window.location = {};
  });

  afterAll(() => {
    window.location = location;
  });

  beforeEach(() => {
    jest.clearAllMocks();
    mockGet.mockReturnValue("csrf-1");
    global.fetch = jest.fn().mockResolvedValue({ ok: true });
    window.location = {};
  });

  afterEach(() => {
    delete global.fetch;
  });

  it("should ask the server to revoke tokens with the csrf token", async () => {
    await onLogout();

    const [url, options] = global.fetch.mock.calls[0];
    expect(url).toBe("/logout");
    expect(options.method).toBe("POST");
    expect(options.headers.get("CSRF-Token")).toBe("csrf-1");
  });

  it("should call the server before clearing token cookies", async () => {
    await onLogout();

    expect(global.fetch.mock.invocationCallOrder[0]).toBeLessThan(
      mockRemove.mock.invocationCallOrder[0],
    );
  });

  it("should warn but still log out when the server rejects", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
    global.fetch.mockResolvedValue({ ok: false, status: 403 });

    await onLogout();

    expect(console.warn).toHaveBeenCalledWith(
      new Error("Logout failed with status 403"),
    );
    expect(window.location).toBe("/");
    console.warn.mockRestore();
  });

  it("should clear token cookies and go home", async () => {
    await onLogout();

    expect(mockRemove).toHaveBeenCalledWith("access_token");
    expect(mockRemove).toHaveBeenCalledWith("refresh_token");
    expect(window.location).toBe("/");
  });

  it("should still log out locally when the request fails", async () => {
    jest.spyOn(console, "warn").mockImplementation(() => {});
    global.fetch.mockRejectedValue(new Error("network"));

    await onLogout();

    expect(mockRemove).toHaveBeenCalledWith("refresh_token");
    expect(window.location).toBe("/");
    console.warn.mockRestore();
  });
});
