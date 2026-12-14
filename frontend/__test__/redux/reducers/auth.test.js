import auth from "../../../redux/reducers/auth";
import {
  SET_USER,
  CLEAR_USER,
  SET_GROUP,
  PUT_USER,
  PUT_USER_SUC,
  PUT_USER_FAL,
  PUT_PASSWORD,
  PUT_PASSWORD_SUC,
  PUT_PASSWORD_FAL,
  PUT_PREFERENCE,
  PUT_PREFERENCE_SUC,
  PUT_PREFERENCE_FAL,
  GET_PROFILE,
  GET_PROFILE_SUC,
  GET_PROFILE_FAL,
  PUT_PROFILE,
  PUT_PROFILE_SUC,
  PUT_PROFILE_FAL,
  SET_FEATURE_ENABLE,
  SET_FRONT_DESK_INI,
  CLEAR_FRONT_DESK,
  SET_PUBLIC_FORM_INI,
  CLEAR_PUBLIC_FORM,
  SAVE_GUEST_SIGN_LAST_USE,
  CLEAR_GUEST_SIGN_LAST_USE,
} from "../../../constants/authTypes";

describe("auth reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = auth(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.user).toBeNull();
  });

  it("should set isFake and merge user with lowercased lang on SET_USER", () => {
    const state = auth(undefined, {
      type: SET_USER,
      payload: {
        isFake: true,
        user: { confirmed: true, lang: "EN", name: "n1" },
      },
    });
    expect(state.isFake).toBe(true);
    expect(state.isVerified).toBe(true);
    expect(state.user).toEqual({ confirmed: true, lang: "en", name: "n1" });
  });

  it("should set isFake false and skip user merge when payload.user missing on SET_USER", () => {
    const state = auth(undefined, {
      type: SET_USER,
      payload: { isFake: false },
    });
    expect(state.isFake).toBe(false);
    expect(state.user).toBeNull();
  });

  it("should merge with previous user state on SET_USER", () => {
    const withUser = auth(undefined, {
      type: SET_USER,
      payload: { user: { confirmed: true, lang: "en", name: "n1" } },
    });
    const state = auth(withUser, {
      type: SET_USER,
      payload: { user: { lang: "fr" } },
    });
    expect(state.user.name).toBe("n1");
    expect(state.user.lang).toBe("fr");
  });

  it("should reset to the initial state on CLEAR_USER", () => {
    const dirty = auth(undefined, {
      type: SET_USER,
      payload: { user: { confirmed: true, name: "n1" } },
    });
    const state = auth(dirty, { type: CLEAR_USER });
    expect(state).toEqual(auth(undefined, { type: "@@INIT" }));
  });

  it("should set organization on SET_GROUP", () => {
    expect(
      auth(undefined, { type: SET_GROUP, payload: { org: { id: "o1" } } })
        .organization,
    ).toEqual({ id: "o1" });
  });

  it("should set isLoadingUser true on PUT_USER", () => {
    expect(auth(undefined, { type: PUT_USER }).isLoadingUser).toBe(true);
  });

  it.each([[PUT_USER_SUC], [PUT_USER_FAL]])(
    "should set isLoadingUser false on %s",
    (type) => {
      expect(auth(undefined, { type }).isLoadingUser).toBe(false);
    },
  );

  it.each([[PUT_PASSWORD], [PUT_PREFERENCE], [GET_PROFILE], [PUT_PROFILE]])(
    "should set isLoading true on %s",
    (type) => {
      expect(auth(undefined, { type }).isLoading).toBe(true);
    },
  );

  it.each([
    [PUT_PASSWORD_SUC],
    [PUT_PASSWORD_FAL],
    [PUT_PREFERENCE_SUC],
    [PUT_PREFERENCE_FAL],
    [GET_PROFILE_FAL],
    [PUT_PROFILE_SUC],
    [PUT_PROFILE_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(auth(undefined, { type }).isLoading).toBe(false);
  });

  it("should merge profile into user on GET_PROFILE_SUC when user is null", () => {
    const state = auth(undefined, {
      type: GET_PROFILE_SUC,
      payload: { name: "profile1" },
    });
    expect(state.isLoading).toBe(false);
    expect(state.user).toEqual({ profile: { name: "profile1" } });
  });

  it("should set features on SET_FEATURE_ENABLE", () => {
    expect(
      auth(undefined, { type: SET_FEATURE_ENABLE, payload: { f1: true } })
        .features,
    ).toEqual({ f1: true });
  });

  it("should set isFrontDesk true on SET_FRONT_DESK_INI", () => {
    expect(auth(undefined, { type: SET_FRONT_DESK_INI }).isFrontDesk).toBe(
      true,
    );
  });

  it("should set isFrontDesk false on CLEAR_FRONT_DESK", () => {
    const dirty = auth(undefined, { type: SET_FRONT_DESK_INI });
    expect(auth(dirty, { type: CLEAR_FRONT_DESK }).isFrontDesk).toBe(false);
  });

  it("should set isPublicFormSigning and isFake true on SET_PUBLIC_FORM_INI", () => {
    const state = auth(undefined, { type: SET_PUBLIC_FORM_INI });
    expect(state.isPublicFormSigning).toBe(true);
    expect(state.isFake).toBe(true);
  });

  it("should clear public form signing fields on CLEAR_PUBLIC_FORM", () => {
    const dirty = auth(undefined, { type: SET_PUBLIC_FORM_INI });
    const state = auth(dirty, { type: CLEAR_PUBLIC_FORM });
    expect(state.isPublicFormSigning).toBe(false);
    expect(state.isFake).toBe(false);
    expect(state.user).toBeNull();
  });

  it("should set guestSignLastUse on SAVE_GUEST_SIGN_LAST_USE", () => {
    expect(
      auth(undefined, {
        type: SAVE_GUEST_SIGN_LAST_USE,
        payload: { email: "e@test.com" },
      }).guestSignLastUse,
    ).toEqual({ email: "e@test.com" });
  });

  it("should clear guestSignLastUse on CLEAR_GUEST_SIGN_LAST_USE", () => {
    const dirty = auth(undefined, {
      type: SAVE_GUEST_SIGN_LAST_USE,
      payload: { email: "e@test.com" },
    });
    const state = auth(dirty, { type: CLEAR_GUEST_SIGN_LAST_USE });
    expect(state.guestSignLastUse).toBeNull();
  });

  it("should not mutate the previous state object", () => {
    const prev = auth(undefined, { type: "@@INIT" });
    auth(prev, { type: SET_FRONT_DESK_INI });
    expect(prev.isFrontDesk).toBe(false);
  });
});
