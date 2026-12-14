import * as actions from "../../../redux/actions/member";
import * as types from "../../../constants/memberTypes";

describe("member actions", () => {
  it("should create a GET_CONTACTS action", () => {
    expect(actions.getContacts()).toEqual({ type: types.GET_CONTACTS });
  });

  it("should create a DEL_CONTACT action", () => {
    expect(actions.delContact({ id: 1 })).toEqual({
      type: types.DEL_CONTACT,
      payload: { id: 1 },
    });
  });
});
