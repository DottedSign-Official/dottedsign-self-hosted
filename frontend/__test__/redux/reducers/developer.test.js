import developer from "../../../redux/reducers/developer";
import {
  FETCHING_DEVELOPER,
  GET_ALL_MEMBERS,
  GET_ALL_MEMBERS_SUC,
  GET_ALL_MEMBERS_FAL,
  MODIFY_MEMBER_STATUS_SUC,
  MODIFY_MEMBER_STATUS_FAL,
  GET_ALL_GROUPS,
  GET_ALL_GROUPS_SUC,
  GET_ALL_GROUPS_FAL,
  RETRY_CA,
  RETRY_CA_SUC,
  RETRY_CA_FAL,
  GET_SIDEKIQ_RETRY_LIST,
  GET_SIDEKIQ_RETRY_LIST_SUC,
  GET_SIDEKIQ_RETRY_LIST_FAL,
} from "../../../constants/developerTypes";

describe("developer reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = developer(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.members).toEqual([]);
    expect(state.groups).toEqual([]);
  });

  it.each([
    [RETRY_CA],
    [FETCHING_DEVELOPER],
    [GET_ALL_MEMBERS],
    [GET_ALL_GROUPS],
    [GET_SIDEKIQ_RETRY_LIST],
  ])("should set isLoading true on %s", (type) => {
    expect(developer(undefined, { type }).isLoading).toBe(true);
  });

  it.each([
    [RETRY_CA_SUC],
    [RETRY_CA_FAL],
    [GET_ALL_MEMBERS_FAL],
    [MODIFY_MEMBER_STATUS_SUC],
    [MODIFY_MEMBER_STATUS_FAL],
    [GET_ALL_GROUPS_FAL],
    [GET_SIDEKIQ_RETRY_LIST_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(developer(undefined, { type }).isLoading).toBe(false);
  });

  it("should set members, currentPage and totalPages on GET_ALL_MEMBERS_SUC", () => {
    const state = developer(undefined, {
      type: GET_ALL_MEMBERS_SUC,
      payload: { members: ["m1"], currentPage: 2, totalPages: 5 },
    });
    expect(state.isLoading).toBe(false);
    expect(state.members).toEqual(["m1"]);
    expect(state.currentPage).toBe(2);
    expect(state.totalPages).toBe(5);
  });

  it("should set groups, currentPage and totalPages on GET_ALL_GROUPS_SUC", () => {
    const state = developer(undefined, {
      type: GET_ALL_GROUPS_SUC,
      payload: { groups: ["g1"], currentPage: 3, totalPages: 4 },
    });
    expect(state.isLoading).toBe(false);
    expect(state.groups).toEqual(["g1"]);
    expect(state.currentPage).toBe(3);
    expect(state.totalPages).toBe(4);
  });

  it("should set sidekiqRetryList on GET_SIDEKIQ_RETRY_LIST_SUC", () => {
    const state = developer(undefined, {
      type: GET_SIDEKIQ_RETRY_LIST_SUC,
      payload: { sidekiqRetryList: ["r1"] },
    });
    expect(state.isLoading).toBe(false);
    expect(state.sidekiqRetryList).toEqual(["r1"]);
  });
});
