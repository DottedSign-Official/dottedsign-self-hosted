import * as actions from "../../../redux/actions/search";
import * as types from "../../../constants/searchTypes";

describe("search actions", () => {
  it("should create a RESET_SEARCH action", () => {
    expect(actions.resetSearch()).toEqual({ type: types.RESET_SEARCH });
  });

  it("should create a GET_TASKS_SEARCH action", () => {
    expect(actions.getTasksSearch({ keyword: "a" })).toEqual({
      type: types.GET_TASKS_SEARCH,
      payload: { keyword: "a" },
    });
  });

  it("should create a SET_CONDITIONS action", () => {
    expect(actions.setConditions({ keyword: "a" })).toEqual({
      type: types.SET_CONDITIONS,
      payload: { keyword: "a" },
    });
  });

  it("should create a GET_TASKS_SEARCH_DEVELOPER action", () => {
    expect(actions.getTaskSearchDeveloper({ id: 1 })).toEqual({
      type: types.GET_TASKS_SEARCH_DEVELOPER,
      payload: { id: 1 },
    });
  });

  it("should create a GET_TASKS_SEARCH_DEVELOPER_DETAIL action", () => {
    expect(actions.getTaskSearchDeveloperDetail({ id: 1 })).toEqual({
      type: types.GET_TASKS_SEARCH_DEVELOPER_DETAIL,
      payload: { id: 1 },
    });
  });
});
