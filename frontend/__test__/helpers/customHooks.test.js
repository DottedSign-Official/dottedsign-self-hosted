import { renderHook, act } from "@testing-library/react";
import { mockReduxBeforeAll, mockRedux } from "../helpers/redux";
import {
  useEventListener,
  useInterval,
  cancellablePromise,
  useCommonValidators,
  useFormValidations,
  useWithInDiv,
  useSigningGroups,
  useCheckWindowIdleHook,
  usePageVisibility,
  usePrevious,
} from "../../helpers/customHooks";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));

describe("useEventListener", () => {
  it("should attach and detach the handler on the given element", () => {
    const element = document.createElement("div");
    const addSpy = jest.spyOn(element, "addEventListener");
    const removeSpy = jest.spyOn(element, "removeEventListener");
    const handler = jest.fn();

    const { unmount } = renderHook(() =>
      useEventListener("click", handler, element),
    );

    expect(addSpy).toHaveBeenCalledWith("click", expect.any(Function));

    unmount();
    expect(removeSpy).toHaveBeenCalledWith("click", expect.any(Function));
  });

  it("should not throw when element does not support addEventListener", () => {
    expect(() =>
      renderHook(() => useEventListener("click", jest.fn(), null)),
    ).not.toThrow();
  });

  it("should invoke the latest handler when the event fires", () => {
    const element = document.createElement("div");
    const handler = jest.fn();

    renderHook(() => useEventListener("click", handler, element));

    act(() => {
      element.dispatchEvent(new Event("click"));
    });

    expect(handler).toHaveBeenCalled();
  });
});

describe("useInterval", () => {
  beforeEach(() => jest.useFakeTimers());
  afterEach(() => jest.useRealTimers());

  it("should call the callback repeatedly at the given delay", () => {
    const callback = jest.fn();
    renderHook(() => useInterval(callback, 1000));

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(callback).toHaveBeenCalledTimes(3);
  });

  it("should not schedule an interval when delay is null", () => {
    const callback = jest.fn();
    renderHook(() => useInterval(callback, null));

    act(() => {
      jest.advanceTimersByTime(3000);
    });

    expect(callback).not.toHaveBeenCalled();
  });
});

describe("cancellablePromise", () => {
  it("should resolve with the value when not canceled", async () => {
    const { promise } = cancellablePromise(Promise.resolve("done"));
    await expect(promise).resolves.toEqual({ value: "done" });
  });

  it("should reject when canceled before the promise resolves", async () => {
    let resolveOriginal;
    const original = new Promise((resolve) => {
      resolveOriginal = resolve;
    });
    const { promise, cancel } = cancellablePromise(original);
    cancel();
    resolveOriginal("done");
    await expect(promise).rejects.toEqual({ isCanceled: true, value: "done" });
  });

  it("should reject when the original promise rejects", async () => {
    const { promise } = cancellablePromise(Promise.reject("fail"));
    await expect(promise).rejects.toEqual({ isCanceled: false, error: "fail" });
  });
});

describe("useCommonValidators", () => {
  it("should validate required field", () => {
    const { result } = renderHook(() => useCommonValidators());
    expect(result.current.requiredValidator("")).toBe("required");
    expect(result.current.requiredValidator("value")).toBeNull();
    expect(result.current.requiredValidator(0)).toBeNull();
  });

  it("should validate email field", () => {
    const { result } = renderHook(() => useCommonValidators());
    expect(result.current.emailValidator("a@b.com")).toBeNull();
    expect(result.current.emailValidator("invalid")).toBe("should_be_an_email");
  });

  it("should validate password field", () => {
    const { result } = renderHook(() => useCommonValidators());
    expect(result.current.passwordValidator("12345678")).toBeNull();
    expect(result.current.passwordValidator("123")).toBe("invalid_password");
  });

  it("should validate trim field", () => {
    const { result } = renderHook(() => useCommonValidators());
    expect(result.current.trimValidator("value")).toBeNull();
    expect(result.current.trimValidator(" value ")).toBe(
      "should_not_have_whitespace",
    );
  });

  it("should validate max length field", () => {
    const { result } = renderHook(() => useCommonValidators());
    expect(result.current.maxLengthValidator(5)("abc")).toBeNull();
    expect(result.current.maxLengthValidator(5)("abcdef")).toBe(
      "exceed_length_limit",
    );
  });
});

describe("useFormValidations", () => {
  const fieldValidators = {
    name: (value) => (value ? null : "required"),
    email: [(value) => (value ? null : "required")],
  };

  it("should initialize formErrors to null for each field", () => {
    const { result } = renderHook(() => useFormValidations(fieldValidators));
    expect(result.current.formErrors).toEqual({ name: null, email: null });
    expect(result.current.isFormValid).toBe(true);
  });

  it("should set an error and report invalid on validate failure", () => {
    const { result } = renderHook(() => useFormValidations(fieldValidators));

    let isValid;
    act(() => {
      isValid = result.current.validate({ name: "" }, "name");
    });

    expect(isValid).toBe(false);
    expect(result.current.formErrors.name).toBe("required");
  });

  it("should clear an error when validate passes", () => {
    const { result } = renderHook(() => useFormValidations(fieldValidators));

    act(() => {
      result.current.validate({ name: "" }, "name");
    });
    act(() => {
      result.current.validate({ name: "value" }, "name");
    });

    expect(result.current.formErrors.name).toBeNull();
  });

  it("should validate all fields with validateAll", () => {
    const { result } = renderHook(() => useFormValidations(fieldValidators));

    let isValid;
    act(() => {
      isValid = result.current.validateAll({ name: "", email: "" });
    });

    expect(isValid).toBe(false);
    expect(result.current.formErrors).toEqual({
      name: "required",
      email: "required",
    });
  });

  it("should reset formErrors when resetObserved changes", () => {
    const { result, rerender } = renderHook(
      ({ resetObserved }) => useFormValidations(fieldValidators, resetObserved),
      { initialProps: { resetObserved: null } },
    );

    act(() => {
      result.current.validateAll({ name: "", email: "" });
    });
    expect(result.current.formErrors.name).toBe("required");

    rerender({ resetObserved: {} });

    expect(result.current.formErrors).toEqual({ name: null, email: null });
  });
});

describe("useWithInDiv", () => {
  it("should toggle isWithInDiv on pointer enter/leave events", () => {
    const div = document.createElement("div");
    const { result } = renderHook(() => useWithInDiv(div));

    expect(result.current.isWithInDiv).toBe(false);

    act(() => {
      div.dispatchEvent(new Event("pointerenter"));
    });
    expect(result.current.isWithInDiv).toBe(true);

    act(() => {
      div.dispatchEvent(new Event("pointerleave"));
    });
    expect(result.current.isWithInDiv).toBe(false);
  });

  it("should default divRef to null when no div is given", () => {
    const { result } = renderHook(() => useWithInDiv());
    expect(result.current.divRef.current).toBeNull();
  });
});

describe("useSigningGroups", () => {
  mockReduxBeforeAll();

  it("should return creatable/editable flags with amount from state and a fixed limit", () => {
    mockRedux({ settings: { signingGroupTotalAmount: 10 } });
    const { result } = renderHook(() => useSigningGroups());

    expect(result.current).toEqual({
      isCreatable: true,
      isEditable: true,
      amount: 10,
      limit: 999,
    });
  });
});

describe("useCheckWindowIdleHook", () => {
  it("should start idle and become active on mousedown then idle again on mouseup", () => {
    const { result } = renderHook(() => useCheckWindowIdleHook());
    expect(result.current).toBe(true);

    act(() => {
      window.dispatchEvent(new Event("mousedown"));
    });
    expect(result.current).toBe(false);

    act(() => {
      window.dispatchEvent(new Event("mouseup"));
    });
    expect(result.current).toBe(true);
  });
});

describe("usePageVisibility", () => {
  it("should reflect document.visibilityState changes", () => {
    const { result } = renderHook(() => usePageVisibility());
    expect(result.current).toBe(true);

    Object.defineProperty(document, "visibilityState", {
      value: "hidden",
      configurable: true,
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(result.current).toBe(false);

    Object.defineProperty(document, "visibilityState", {
      value: "visible",
      configurable: true,
    });
    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });
    expect(result.current).toBe(true);
  });
});

describe("usePrevious", () => {
  it("should return the previous value after a rerender", () => {
    const { result, rerender } = renderHook(({ value }) => usePrevious(value), {
      initialProps: { value: 1 },
    });
    expect(result.current).toBeUndefined();

    rerender({ value: 2 });
    expect(result.current).toBe(1);

    rerender({ value: 3 });
    expect(result.current).toBe(2);
  });
});
