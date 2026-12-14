const mockGet = jest.fn();
const mockSet = jest.fn();
jest.mock("js-cookie", () => ({
  get: (...args) => mockGet(...args),
  set: (...args) => mockSet(...args),
}));

import { setCSRFToken, withCSRFToken } from "../../../helpers/csrf/client";

describe("setCSRFToken", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should store the token under the csrfToken cookie key", () => {
    setCSRFToken("token-123");
    expect(mockSet).toHaveBeenCalledWith("csrfToken", "token-123");
  });
});

describe("withCSRFToken", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockGet.mockReturnValue("cookie-token");
  });

  it("should add a CSRF-Token header built from the csrfToken cookie", () => {
    const result = withCSRFToken({ method: "POST", headers: new Headers() });

    expect(mockGet).toHaveBeenCalledWith("csrfToken");
    expect(result.method).toBe("POST");
    expect(result.headers.get("CSRF-Token")).toBe("cookie-token");
  });

  it("should preserve existing headers alongside the CSRF token", () => {
    const result = withCSRFToken({
      headers: new Headers({ Accept: "application/json" }),
    });

    expect(result.headers.get("Accept")).toBe("application/json");
    expect(result.headers.get("CSRF-Token")).toBe("cookie-token");
  });
});
