import * as actions from "../../../redux/actions/login";
import * as types from "../../../constants/loginTypes";

describe("login actions", () => {
  it("should create a SET_MODE action", () => {
    expect(actions.setMode("account")).toEqual({
      type: types.SET_MODE,
      data: "account",
    });
  });

  it("should create a LOGIN action", () => {
    expect(actions.login({ email: "a@b.com" })).toEqual({
      type: types.LOGIN,
      payload: { email: "a@b.com" },
    });
  });

  it("should create a REGISTER action", () => {
    expect(actions.register({ email: "a@b.com" })).toEqual({
      type: types.REGISTER,
      payload: { email: "a@b.com" },
    });
  });

  it("should create a FORGET_PWD action", () => {
    expect(actions.forgetPwd({ email: "a@b.com" })).toEqual({
      type: types.FORGET_PWD,
      data: { email: "a@b.com" },
    });
  });

  it("should create a RESET_PWD action", () => {
    expect(actions.resetPwd({ password: "pw" })).toEqual({
      type: types.RESET_PWD,
      payload: { password: "pw" },
    });
  });
});
