import * as actions from "../../../redux/actions/developer";
import * as types from "../../../constants/developerTypes";

const actionCases = [
  ["retryCA", [{ a: 1 }], { type: types.RETRY_CA, payload: { a: 1 } }],
  [
    "getAllMembers",
    [{ page: 1 }],
    { type: types.GET_ALL_MEMBERS, payload: { page: 1 } },
  ],
  [
    "modifyMemberStatus",
    [{ id: "m1" }],
    { type: types.MODIFY_MEMBER_STATUS, payload: { id: "m1" } },
  ],
  [
    "getAllGroups",
    [{ page: 1 }],
    { type: types.GET_ALL_GROUPS, payload: { page: 1 } },
  ],
  [
    "updateGroup",
    [{ id: "g1" }],
    { type: types.UPDATE_GROUP, payload: { id: "g1" } },
  ],
  [
    "createGroup",
    [{ name: "g1" }],
    { type: types.CREATE_GROUP, payload: { name: "g1" } },
  ],
  [
    "assignGroupMember",
    [{ id: "m1" }],
    { type: types.ASSIGN_GROUP_MEMBER, payload: { id: "m1" } },
  ],
  [
    "removeMemberFromGroup",
    [{ id: "m1" }],
    { type: types.REMOVE_MEMBER_FROM_GROUP, payload: { id: "m1" } },
  ],
  [
    "putMemberRole",
    [{ id: "m1", role: "admin" }],
    { type: types.PUT_MEMBER_ROLE, payload: { id: "m1", role: "admin" } },
  ],
  [
    "getSidekiqRetryList",
    [{ page: 1 }],
    { type: types.GET_SIDEKIQ_RETRY_LIST, payload: { page: 1 } },
  ],
  [
    "postDeveloperRollback",
    [{ id: "r1" }],
    { type: types.POST_DEVELOPER_ROLLBACK, payload: { id: "r1" } },
  ],
];

describe("developer actions", () => {
  it.each(actionCases)("should create %s action", (name, args, expected) => {
    expect(actions[name](...args)).toEqual(expected);
  });
});
