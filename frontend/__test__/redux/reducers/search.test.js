import search from "../../../redux/reducers/search";
import {
  RESET_SEARCH,
  GET_TASKS_SEARCH,
  GET_TASKS_SEARCH_SUC,
  GET_TASKS_SEARCH_FAL,
  SET_CONDITIONS,
  GET_TASKS_SEARCH_DEVELOPER,
  GET_TASKS_SEARCH_DEVELOPER_SUC,
  GET_TASKS_SEARCH_DEVELOPER_FAL,
  GET_TASKS_SEARCH_DEVELOPER_DETAIL,
  GET_TASKS_SEARCH_DEVELOPER_DETAIL_SUC,
  GET_TASKS_SEARCH_DEVELOPER_DETAIL_FAL,
} from "../../../constants/searchTypes";

describe("search reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = search(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.keyword).toBe("");
    expect(state.currentTab).toBe("document");
  });

  it("should clear tasksSearchDeveloper and taskDeveloper on RESET_SEARCH", () => {
    const dirty = search(undefined, {
      type: GET_TASKS_SEARCH_DEVELOPER_SUC,
      payload: { tasksSearchDeveloper: ["t1"], taskDeveloper: { id: 1 } },
    });
    const state = search(dirty, { type: RESET_SEARCH });
    expect(state.tasksSearchDeveloper).toBeNull();
    expect(state.taskDeveloper).toBeNull();
  });

  it.each([
    [GET_TASKS_SEARCH],
    [GET_TASKS_SEARCH_DEVELOPER],
    [GET_TASKS_SEARCH_DEVELOPER_DETAIL],
  ])("should set isLoading true on %s", (type) => {
    expect(search(undefined, { type }).isLoading).toBe(true);
  });

  it.each([
    [GET_TASKS_SEARCH_FAL],
    [GET_TASKS_SEARCH_DEVELOPER_FAL],
    [GET_TASKS_SEARCH_DEVELOPER_DETAIL_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(search(undefined, { type }).isLoading).toBe(false);
  });

  it("should set search results on GET_TASKS_SEARCH_SUC", () => {
    const state = search(undefined, {
      type: GET_TASKS_SEARCH_SUC,
      payload: {
        currentPage: 2,
        totalPages: 3,
        totalTasks: 10,
        tasksSearch: ["t1"],
      },
    });
    expect(state.isLoading).toBe(false);
    expect(state.currentPage).toBe(2);
    expect(state.totalPages).toBe(3);
    expect(state.totalTasks).toBe(10);
    expect(state.tasksSearch).toEqual(["t1"]);
  });

  it.each([
    [GET_TASKS_SEARCH_DEVELOPER_SUC],
    [GET_TASKS_SEARCH_DEVELOPER_DETAIL_SUC],
  ])("should set tasksSearchDeveloper and taskDeveloper on %s", (type) => {
    const state = search(undefined, {
      type,
      payload: { tasksSearchDeveloper: ["d1"], taskDeveloper: { id: 2 } },
    });
    expect(state.isLoading).toBe(false);
    expect(state.tasksSearchDeveloper).toEqual(["d1"]);
    expect(state.taskDeveloper).toEqual({ id: 2 });
  });

  it("should merge payload keys directly onto state on SET_CONDITIONS", () => {
    const state = search(undefined, {
      type: SET_CONDITIONS,
      payload: { keyword: "abc", currentTab: "envelope" },
    });
    expect(state.keyword).toBe("abc");
    expect(state.currentTab).toBe("envelope");
  });
});
