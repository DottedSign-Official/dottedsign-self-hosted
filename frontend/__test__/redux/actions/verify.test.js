import * as actions from "../../../redux/actions/verify";
import * as types from "../../../constants/verifyTypes";

describe("verify actions", () => {
  it("should create a POST_VERIFY action", () => {
    expect(actions.postVerify({ code: "123456" })).toEqual({
      type: types.POST_VERIFY,
      data: { code: "123456" },
    });
  });
});
