import settings from "../../../redux/reducers/settings";
import {
  GET_BULKS,
  GET_BULKS_SUC,
  GET_BULKS_FAL,
  GET_SIGNING_GROUP,
  GET_SIGNING_GROUP_SUC,
  GET_SIGNING_GROUP_FAL,
  SET_SIGNING_GROUP_CURRENT_PAGE,
  POST_SIGNING_GROUP,
  POST_SIGNING_GROUP_SUC,
  POST_SIGNING_GROUP_FAL,
  PUT_SIGNING_GROUP,
  PUT_SIGNING_GROUP_SUC,
  PUT_SIGNING_GROUP_FAL,
  DEL_SIGNING_GROUP,
  DEL_SIGNING_GROUP_SUC,
  DEL_SIGNING_GROUP_FAL,
  POST_SHARE_SIGNING_GROUP,
  POST_SHARE_SIGNING_GROUP_SUC,
  POST_SHARE_SIGNING_GROUP_FAL,
} from "../../../constants/settingsTypes";

describe("settings reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = settings(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.bulkSendPages).toBe(1);
    expect(state.signingGroup).toBeNull();
  });

  it.each([
    [GET_BULKS],
    [GET_SIGNING_GROUP],
    [POST_SIGNING_GROUP],
    [PUT_SIGNING_GROUP],
    [DEL_SIGNING_GROUP],
    [POST_SHARE_SIGNING_GROUP],
  ])("should set isLoading true on %s", (type) => {
    expect(settings(undefined, { type }).isLoading).toBe(true);
  });

  it.each([
    [GET_BULKS_FAL],
    [GET_SIGNING_GROUP_FAL],
    [POST_SIGNING_GROUP_SUC],
    [POST_SIGNING_GROUP_FAL],
    [PUT_SIGNING_GROUP_SUC],
    [PUT_SIGNING_GROUP_FAL],
    [DEL_SIGNING_GROUP_SUC],
    [DEL_SIGNING_GROUP_FAL],
    [POST_SHARE_SIGNING_GROUP_SUC],
    [POST_SHARE_SIGNING_GROUP_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(settings(undefined, { type }).isLoading).toBe(false);
  });

  it("should set bulkSendPages and bulkSendMissions on GET_BULKS_SUC", () => {
    const state = settings(undefined, {
      type: GET_BULKS_SUC,
      payload: { total_pages: 3, missions: ["m1"] },
    });
    expect(state.isLoading).toBe(false);
    expect(state.bulkSendPages).toBe(3);
    expect(state.bulkSendMissions).toEqual(["m1"]);
  });

  it("should set signingGroup fields on GET_SIGNING_GROUP_SUC with total_count", () => {
    const state = settings(undefined, {
      type: GET_SIGNING_GROUP_SUC,
      payload: { total_count: 5, combinations: ["c1"], total_pages: 2 },
    });
    expect(state.isLoading).toBe(false);
    expect(state.signingGroupTotalAmount).toBe(5);
    expect(state.signingGroup).toEqual(["c1"]);
    expect(state.signingGroupTotalPages).toBe(2);
  });

  it("should default signingGroupTotalAmount to 0 when total_count missing on GET_SIGNING_GROUP_SUC", () => {
    const state = settings(undefined, {
      type: GET_SIGNING_GROUP_SUC,
      payload: { combinations: [], total_pages: 1 },
    });
    expect(state.signingGroupTotalAmount).toBe(0);
  });

  it("should set signingGroupCurrentPage on SET_SIGNING_GROUP_CURRENT_PAGE", () => {
    const state = settings(undefined, {
      type: SET_SIGNING_GROUP_CURRENT_PAGE,
      payload: 4,
    });
    expect(state.signingGroupCurrentPage).toBe(4);
  });
});
