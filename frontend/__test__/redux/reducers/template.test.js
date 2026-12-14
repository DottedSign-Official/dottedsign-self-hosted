import template from "../../../redux/reducers/template";
import {
  FETCHING_TEMPLATE,
  GET_TEMPLATES_ALL,
  GET_TEMPLATES_SUC,
  GET_TEMPLATES_FAL,
  DEL_TEMPLATE,
  DEL_TEMPLATE_SUC,
  DEL_TEMPLATE_FAL,
  SET_LABEL,
  SET_PAGE,
  SET_SEARCH_CONTENT,
  SET_SEARCH_ITEM,
  SET_TEMPLATE,
  PUT_TEMPLATE_SETTINGS,
  PUT_TEMPLATE_SETTINGS_SUC,
  PUT_TEMPLATE_SETTINGS_FAL,
  GET_TEMPLATE_SHARE_INFO,
  GET_TEMPLATE_SHARE_INFO_SUC,
  GET_TEMPLATE_SHARE_INFO_FAL,
  DEL_TEMPLATE_SHARE_INFO,
  PUT_TEMPLATE_SHARE,
  PUT_TEMPLATE_SHARE_SUC,
  PUT_TEMPLATE_SHARE_FAL,
  GET_TEMPLATE_SHARE_LIST,
  GET_TEMPLATE_SHARE_LIST_SUC,
  GET_TEMPLATE_SHARE_LIST_FAL,
  PUT_TEMPLATE_ADMIN_SHARE_SUC,
  PUT_TEMPLATE_ADMIN_SHARE_FAL,
  DELETE_TEMPLATE_ADMIN_SHARE_SUC,
  DELETE_TEMPLATE_ADMIN_SHARE_FAL,
  DUPLICATE_TEMPLATE,
  DUPLICATE_TEMPLATE_SUC,
  DUPLICATE_TEMPLATE_FAL,
} from "../../../constants/templateTypes";
import { TEMPLATE_SEARCH_TYPE } from "../../../constants/constants";

describe("template reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = template(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.searchType).toBe(TEMPLATE_SEARCH_TYPE.name);
  });

  it.each([
    [FETCHING_TEMPLATE],
    [DEL_TEMPLATE],
    [PUT_TEMPLATE_SETTINGS],
    [GET_TEMPLATE_SHARE_INFO],
    [PUT_TEMPLATE_SHARE],
    [GET_TEMPLATE_SHARE_LIST],
    [DUPLICATE_TEMPLATE],
  ])("should set isLoading true on %s", (type) => {
    expect(template(undefined, { type }).isLoading).toBe(true);
  });

  it.each([
    [GET_TEMPLATES_FAL],
    [DEL_TEMPLATE_SUC],
    [DEL_TEMPLATE_FAL],
    [PUT_TEMPLATE_SETTINGS_SUC],
    [PUT_TEMPLATE_SETTINGS_FAL],
    [GET_TEMPLATE_SHARE_INFO_FAL],
    [PUT_TEMPLATE_SHARE_SUC],
    [PUT_TEMPLATE_SHARE_FAL],
    [GET_TEMPLATE_SHARE_LIST_FAL],
    [PUT_TEMPLATE_ADMIN_SHARE_SUC],
    [PUT_TEMPLATE_ADMIN_SHARE_FAL],
    [DELETE_TEMPLATE_ADMIN_SHARE_SUC],
    [DELETE_TEMPLATE_ADMIN_SHARE_FAL],
    [DUPLICATE_TEMPLATE_SUC],
    [DUPLICATE_TEMPLATE_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(template(undefined, { type }).isLoading).toBe(false);
  });

  it("should reset search/label/page fields on GET_TEMPLATES_ALL", () => {
    const dirty = template(undefined, { type: SET_PAGE, payload: 3 });
    const state = template(dirty, { type: GET_TEMPLATES_ALL });
    expect(state.pageFocus).toBe(1);
    expect(state.labelFocus).toEqual([]);
    expect(state.searchContent).toBe("");
    expect(state.searchType).toBe(TEMPLATE_SEARCH_TYPE.name);
  });

  it("should set templates data on GET_TEMPLATES_SUC", () => {
    const state = template(undefined, {
      type: GET_TEMPLATES_SUC,
      payload: {
        templatesCount: 10,
        templatesShareCount: 5,
        templates: ["t1"],
        pages: 2,
      },
    });
    expect(state.isLoading).toBe(false);
    expect(state.templatesCount).toBe(10);
    expect(state.templatesShareCount).toBe(5);
    expect(state.templates).toEqual(["t1"]);
    expect(state.pageAll).toBe(2);
  });

  it("should set labelFocus and reset pageFocus on SET_LABEL", () => {
    const state = template(undefined, {
      type: SET_LABEL,
      payload: ["l1"],
    });
    expect(state.labelFocus).toEqual(["l1"]);
    expect(state.pageFocus).toBe(1);
  });

  it("should set pageFocus on SET_PAGE", () => {
    expect(template(undefined, { type: SET_PAGE, payload: 4 }).pageFocus).toBe(
      4,
    );
  });

  it("should set searchContent and reset pageFocus on SET_SEARCH_CONTENT", () => {
    const state = template(undefined, {
      type: SET_SEARCH_CONTENT,
      payload: "abc",
    });
    expect(state.searchContent).toBe("abc");
    expect(state.pageFocus).toBe(1);
  });

  it("should set searchType on SET_SEARCH_ITEM", () => {
    expect(
      template(undefined, {
        type: SET_SEARCH_ITEM,
        payload: TEMPLATE_SEARCH_TYPE.code,
      }).searchType,
    ).toBe(TEMPLATE_SEARCH_TYPE.code);
  });

  it("should set templateFocus on SET_TEMPLATE", () => {
    expect(
      template(undefined, { type: SET_TEMPLATE, payload: "tmpl1" })
        .templateFocus,
    ).toBe("tmpl1");
  });

  it("should set templateShareInfo on GET_TEMPLATE_SHARE_INFO_SUC", () => {
    const state = template(undefined, {
      type: GET_TEMPLATE_SHARE_INFO_SUC,
      payload: { shared: true },
    });
    expect(state.templateShareInfo).toEqual({ shared: true });
  });

  it("should set isLoading false after GET_TEMPLATE_SHARE_INFO_SUC", () => {
    const loading = template(undefined, { type: GET_TEMPLATE_SHARE_INFO });
    const state = template(loading, {
      type: GET_TEMPLATE_SHARE_INFO_SUC,
      payload: { shared: true },
    });
    expect(state.isLoading).toBe(false);
  });

  it("should clear templateShareInfo on DEL_TEMPLATE_SHARE_INFO", () => {
    const dirty = template(undefined, {
      type: GET_TEMPLATE_SHARE_INFO_SUC,
      payload: { shared: true },
    });
    const state = template(dirty, { type: DEL_TEMPLATE_SHARE_INFO });
    expect(state.templateShareInfo).toBeNull();
  });

  it("should set share list fields on GET_TEMPLATE_SHARE_LIST_SUC", () => {
    const state = template(undefined, {
      type: GET_TEMPLATE_SHARE_LIST_SUC,
      payload: {
        currentPage: 2,
        totalPages: 4,
        totalTemplates: 40,
        templateShareList: ["ts1"],
      },
    });
    expect(state.isLoading).toBe(false);
    expect(state.currentPage).toBe(2);
    expect(state.totalPages).toBe(4);
    expect(state.totalTemplates).toBe(40);
    expect(state.templateShareList).toEqual(["ts1"]);
  });

  it("should not mutate the previous state object", () => {
    const prev = template(undefined, { type: "@@INIT" });
    template(prev, { type: SET_PAGE, payload: 9 });
    expect(prev.pageFocus).toBe(1);
  });
});
