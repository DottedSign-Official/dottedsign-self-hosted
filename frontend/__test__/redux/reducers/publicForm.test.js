import publicForm from "../../../redux/reducers/publicForm";
import {
  SET_IS_PUBLIC_FORM,
  SET_PREVIEW_EMAIL,
  GET_PUBLIC_FORM_PREVIEW,
  GET_PUBLIC_FORM_PREVIEW_SUC,
  GET_PUBLIC_FORM_PREVIEW_FAL,
  SET_TAB_ACTIVE,
  PUT_PUBLIC_FORM_COMPRESS,
  PUT_PUBLIC_FORM_COMPRESS_SUC,
  PUT_PUBLIC_FORM_COMPRESS_FAL,
  GET_PUBLIC_FORM_ALL,
  GET_PUBLIC_FORM_ALL_SUC,
  GET_PUBLIC_FORM_ALL_FAL,
  SET_PUBLIC_FORM_CURRENT_PAGE,
  SET_PUBLIC_FORM_PER_PAGE,
  SET_PUBLIC_FORM_SEARCH_TERM,
  DELETE_PUBLIC_FORM,
  DELETE_PUBLIC_FORM_SUC,
  DELETE_PUBLIC_FORM_FAL,
  GET_PUBLIC_FORM_CSV,
  GET_PUBLIC_FORM_CSV_SUC,
  GET_PUBLIC_FORM_CSV_FAL,
  RESET_PUBLIC_FORM,
  UPDATE_PUBLIC_FORM_CONDITION,
} from "../../../constants/publicFormTypes";
import { PUBLIC_FORM_PER_PAGE } from "../../../constants/constants";

describe("publicForm reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = publicForm(undefined, { type: "@@INIT" });
    expect(state.isLoading).toBe(false);
    expect(state.tabActive).toBe("my_public_forms");
    expect(state.publicFormPerPage).toBe(PUBLIC_FORM_PER_PAGE);
  });

  it("should set isPublicForm on SET_IS_PUBLIC_FORM", () => {
    expect(
      publicForm(undefined, { type: SET_IS_PUBLIC_FORM, payload: true })
        .isPublicForm,
    ).toBe(true);
  });

  it("should set signerEmail on SET_PREVIEW_EMAIL", () => {
    expect(
      publicForm(undefined, {
        type: SET_PREVIEW_EMAIL,
        payload: "e@test.com",
      }).signerEmail,
    ).toBe("e@test.com");
  });

  it.each([
    [GET_PUBLIC_FORM_PREVIEW],
    [GET_PUBLIC_FORM_ALL],
    [DELETE_PUBLIC_FORM],
    [GET_PUBLIC_FORM_CSV],
    [PUT_PUBLIC_FORM_COMPRESS],
  ])("should set isLoading true on %s", (type) => {
    expect(publicForm(undefined, { type }).isLoading).toBe(true);
  });

  it.each([
    [GET_PUBLIC_FORM_PREVIEW_FAL],
    [GET_PUBLIC_FORM_ALL_FAL],
    [DELETE_PUBLIC_FORM_SUC],
    [DELETE_PUBLIC_FORM_FAL],
    [GET_PUBLIC_FORM_CSV_SUC],
    [GET_PUBLIC_FORM_CSV_FAL],
    [PUT_PUBLIC_FORM_COMPRESS_SUC],
    [PUT_PUBLIC_FORM_COMPRESS_FAL],
  ])("should set isLoading false on %s", (type) => {
    expect(publicForm(undefined, { type }).isLoading).toBe(false);
  });

  it("should set publicFormAll and pagination on GET_PUBLIC_FORM_ALL_SUC", () => {
    const state = publicForm(undefined, {
      type: GET_PUBLIC_FORM_ALL_SUC,
      payload: { forms: ["f1"], current_page: 2, total_pages: 5 },
    });
    expect(state.isLoading).toBe(false);
    expect(state.isFetchError).toBe(false);
    expect(state.publicFormAll).toEqual(["f1"]);
    expect(state.publicFormCurrentPage).toBe(2);
    expect(state.publicFormTotalPages).toBe(5);
  });

  it("should set publicFormCurrentPage on SET_PUBLIC_FORM_CURRENT_PAGE", () => {
    expect(
      publicForm(undefined, {
        type: SET_PUBLIC_FORM_CURRENT_PAGE,
        payload: 3,
      }).publicFormCurrentPage,
    ).toBe(3);
  });

  it("should set publicFormPerPage on SET_PUBLIC_FORM_PER_PAGE", () => {
    expect(
      publicForm(undefined, {
        type: SET_PUBLIC_FORM_PER_PAGE,
        payload: 20,
      }).publicFormPerPage,
    ).toBe(20);
  });

  it("should set publicFormSearchTerm on SET_PUBLIC_FORM_SEARCH_TERM", () => {
    expect(
      publicForm(undefined, {
        type: SET_PUBLIC_FORM_SEARCH_TERM,
        payload: "term",
      }).publicFormSearchTerm,
    ).toBe("term");
  });

  it("should set preview fields on GET_PUBLIC_FORM_PREVIEW_SUC", () => {
    const state = publicForm(undefined, {
      type: GET_PUBLIC_FORM_PREVIEW_SUC,
      payload: {
        file_name: "f.pdf",
        preview_url: "http://preview",
        download_url: "http://download",
        signer_name: "sn",
        signer_email: "se@test.com",
        signer_infos: ["si"],
        form_token: "tok",
      },
    });
    expect(state.isLoading).toBe(false);
    expect(state.isFetchError).toBe(false);
    expect(state.isFileDeleted).toBe(false);
    expect(state.loaded).toBe(true);
    expect(state.title).toBe("f.pdf");
    expect(state.fileUrl).toBe("http://preview");
    expect(state.dlodUrl).toBe("http://download");
    expect(state.info).toEqual({
      task_status: "waiting",
      signer_name: "sn",
      signer_email: "se@test.com",
    });
    expect(state.signer_infos).toEqual(["si"]);
    expect(state.form_token).toBe("tok");
  });

  it("should set tabActive on SET_TAB_ACTIVE", () => {
    expect(
      publicForm(undefined, { type: SET_TAB_ACTIVE, payload: "shared" })
        .tabActive,
    ).toBe("shared");
  });

  it("should reset keys present in initialState on RESET_PUBLIC_FORM", () => {
    const dirty = publicForm(undefined, {
      type: SET_TAB_ACTIVE,
      payload: "shared",
    });
    const state = publicForm(dirty, { type: RESET_PUBLIC_FORM });
    expect(state.tabActive).toBe("my_public_forms");
  });

  it("should reset keys absent from initialState on RESET_PUBLIC_FORM", () => {
    const dirty = publicForm(undefined, {
      type: SET_IS_PUBLIC_FORM,
      payload: true,
    });
    const state = publicForm(dirty, { type: RESET_PUBLIC_FORM });
    expect(state.isPublicForm).toBeUndefined();
  });

  it("should set condition fields on UPDATE_PUBLIC_FORM_CONDITION", () => {
    const state = publicForm(undefined, {
      type: UPDATE_PUBLIC_FORM_CONDITION,
      payload: {
        category: "shared",
        page: 2,
        per_page: 30,
        terms: "keyword",
      },
    });
    expect(state.tabActive).toBe("shared");
    expect(state.publicFormCurrentPage).toBe(2);
    expect(state.publicFormPerPage).toBe(30);
    expect(state.publicFormSearchTerm).toBe("keyword");
  });

  it("should not mutate the previous state object", () => {
    const prev = publicForm(undefined, { type: "@@INIT" });
    publicForm(prev, { type: SET_TAB_ACTIVE, payload: "shared" });
    expect(prev.tabActive).toBe("my_public_forms");
  });
});
