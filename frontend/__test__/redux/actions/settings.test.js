import * as actions from "../../../redux/actions/settings";
import * as types from "../../../constants/settingsTypes";

const actionCases = [
  ["getBulks", [{ page: 1 }], { type: types.GET_BULKS, data: { page: 1 } }],
  [
    "getSigningGroup",
    [{ page: 1 }],
    { type: types.GET_SIGNING_GROUP, data: { page: 1 } },
  ],
  [
    "setSigningGroupCurrentPage",
    [2],
    { type: types.SET_SIGNING_GROUP_CURRENT_PAGE, payload: 2 },
  ],
  [
    "postSigningGroup",
    [{ name: "g1" }],
    { type: types.POST_SIGNING_GROUP, data: { name: "g1" } },
  ],
  [
    "putSigningGroup",
    [{ id: "g1" }],
    { type: types.PUT_SIGNING_GROUP, data: { id: "g1" } },
  ],
  [
    "delSigningGroup",
    [{ id: "g1" }],
    { type: types.DEL_SIGNING_GROUP, data: { id: "g1" } },
  ],
  [
    "postShareSigningGroup",
    [{ id: "g1" }],
    { type: types.POST_SHARE_SIGNING_GROUP, data: { id: "g1" } },
  ],
];

describe("settings actions", () => {
  it.each(actionCases)("should create %s action", (name, args, expected) => {
    expect(actions[name](...args)).toEqual(expected);
  });
});
