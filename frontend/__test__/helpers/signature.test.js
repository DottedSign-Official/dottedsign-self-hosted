import { renderHook, act } from "@testing-library/react";
import { useSignCache } from "../../helpers/signature";

describe("useSignCache", () => {
  beforeEach(() => {
    sessionStorage.clear();
  });

  it("should cache a signature under a workId-scoped key", () => {
    sessionStorage.setItem("dottedsign_work_id", "work-1");
    const { result } = renderHook(() => useSignCache());

    act(() => {
      result.current.onCacheSignature({ raw: "abc" });
    });

    expect(sessionStorage.getItem("signature-work-1")).toBe(
      JSON.stringify({ raw: "abc" }),
    );
  });

  it("should clear the cached signature when the hook unmounts", () => {
    sessionStorage.setItem("dottedsign_work_id", "work-2");
    sessionStorage.setItem("signature-work-2", JSON.stringify({ raw: "x" }));

    const { unmount } = renderHook(() => useSignCache());
    unmount();

    expect(sessionStorage.getItem("signature-work-2")).toBeNull();
  });

  it("should clear the cached signature on beforeunload", () => {
    sessionStorage.setItem("dottedsign_work_id", "work-3");
    sessionStorage.setItem("signature-work-3", JSON.stringify({ raw: "x" }));

    renderHook(() => useSignCache());
    window.dispatchEvent(new Event("beforeunload"));

    expect(sessionStorage.getItem("signature-work-3")).toBeNull();
  });
});
