import { renderHook, act } from "@testing-library/react";
import { disableBodyScroll, clearAllBodyScrollLocks } from "body-scroll-lock";
import ScrollLock from "../../helpers/scrollLock";

jest.mock("body-scroll-lock", () => ({
  disableBodyScroll: jest.fn(),
  clearAllBodyScrollLocks: jest.fn(),
}));

describe("ScrollLock", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    document.body.innerHTML = '<div id="target"></div>';
    jest.clearAllMocks();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("should disable body scroll for the target element after the delay", () => {
    renderHook(() => ScrollLock({ targetId: "target" }));

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(disableBodyScroll).toHaveBeenCalledWith(
      document.querySelector("#target"),
    );
  });

  it("should clear all body scroll locks and cancel the pending timer on unmount", () => {
    const { unmount } = renderHook(() => ScrollLock({ targetId: "target" }));
    unmount();

    act(() => {
      jest.advanceTimersByTime(200);
    });

    expect(clearAllBodyScrollLocks).toHaveBeenCalled();
    expect(disableBodyScroll).not.toHaveBeenCalled();
  });
});
