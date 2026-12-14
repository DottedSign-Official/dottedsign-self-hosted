import * as actions from "../../../redux/actions/accept";
import * as types from "../../../constants/acceptTypes";

describe("accept actions", () => {
  it("should create a POST_ACCEPTANCE action", () => {
    expect(actions.postAcceptance({ id: 1 })).toEqual({
      type: types.POST_ACCEPTANCE,
      data: { id: 1 },
    });
  });
});
