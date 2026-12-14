import pdf from "../../../redux/reducers/pdf";
import {
  SET_DOCUMENT,
  SET_VIEWPORT,
  SET_CURRENT_PAGE,
  SET_TOTAL_PAGE,
  SET_THUMBNAILS,
  RESET_PDF,
  SET_IS_MOBILE,
  SET_IS_RENDER_DONE,
  SET_TO_RENDER_PAGES,
} from "../../../constants/pdfTypes";

describe("pdf reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = pdf(undefined, { type: "@@INIT" });
    expect(state.currentPage).toBe(1);
    expect(state.isMobile).toBe(false);
  });

  it("should set pdfDocument from action.doc on SET_DOCUMENT", () => {
    expect(
      pdf(undefined, { type: SET_DOCUMENT, doc: "doc1" }).pdfDocument,
    ).toBe("doc1");
  });

  it("should set viewport fields from action.payload on SET_VIEWPORT", () => {
    const state = pdf(undefined, {
      type: SET_VIEWPORT,
      payload: {
        viewport: ["v1"],
        viewportContainer: ["vc1"],
        rotates: 90,
        scale: 2,
        scaleArr: [1, 2],
      },
    });
    expect(state.viewport).toEqual(["v1"]);
    expect(state.viewportContainer).toEqual(["vc1"]);
    expect(state.pdfRotates).toBe(90);
    expect(state.scale).toBe(2);
    expect(state.scaleArr).toEqual([1, 2]);
  });

  it("should keep previous values when action.payload is missing on SET_VIEWPORT", () => {
    const dirty = pdf(undefined, {
      type: SET_VIEWPORT,
      payload: { viewport: ["v1"], rotates: 90, scale: 2 },
    });
    const state = pdf(dirty, { type: SET_VIEWPORT, payload: null });
    expect(state.viewport).toEqual(["v1"]);
    expect(state.pdfRotates).toBe(90);
    expect(state.scale).toBe(2);
  });

  it("should keep previous scale/rotates when payload values are falsy (0) on SET_VIEWPORT", () => {
    const dirty = pdf(undefined, {
      type: SET_VIEWPORT,
      payload: { rotates: 90, scale: 2 },
    });
    const state = pdf(dirty, {
      type: SET_VIEWPORT,
      payload: { rotates: 0, scale: 0 },
    });
    expect(state.pdfRotates).toBe(90);
    expect(state.scale).toBe(2);
  });

  it("should set isRenderDone on SET_IS_RENDER_DONE", () => {
    expect(
      pdf(undefined, {
        type: SET_IS_RENDER_DONE,
        payload: { isRenderDone: true },
      }).isRenderDone,
    ).toBe(true);
  });

  it("should set currentPage from action.currentPage on SET_CURRENT_PAGE", () => {
    expect(
      pdf(undefined, { type: SET_CURRENT_PAGE, currentPage: 3 }).currentPage,
    ).toBe(3);
  });

  it("should set totalPage from action.totalPage on SET_TOTAL_PAGE", () => {
    expect(
      pdf(undefined, { type: SET_TOTAL_PAGE, totalPage: 10 }).totalPage,
    ).toBe(10);
  });

  it("should reset all initialState keys on RESET_PDF", () => {
    const dirty = pdf(undefined, {
      type: SET_CURRENT_PAGE,
      currentPage: 5,
    });
    const state = pdf(dirty, { type: RESET_PDF });
    expect(state.currentPage).toBe(1);
  });

  it("should reset toRenderPages on RESET_PDF", () => {
    const dirty = pdf(undefined, {
      type: SET_TO_RENDER_PAGES,
      payload: [1, 2],
    });
    const state = pdf(dirty, { type: RESET_PDF });
    expect(state.toRenderPages).toBeUndefined();
  });

  it("should set isMobile from action.payload.isMobile on SET_IS_MOBILE", () => {
    expect(
      pdf(undefined, { type: SET_IS_MOBILE, payload: { isMobile: true } })
        .isMobile,
    ).toBe(true);
  });

  it("should set thumbnails on SET_THUMBNAILS", () => {
    expect(
      pdf(undefined, { type: SET_THUMBNAILS, payload: ["t1"] }).thumbnails,
    ).toEqual(["t1"]);
  });

  it("should set toRenderPages on SET_TO_RENDER_PAGES", () => {
    expect(
      pdf(undefined, { type: SET_TO_RENDER_PAGES, payload: [1, 2] })
        .toRenderPages,
    ).toEqual([1, 2]);
  });

  it("should not mutate the previous state object", () => {
    const prev = pdf(undefined, { type: "@@INIT" });
    pdf(prev, { type: SET_CURRENT_PAGE, currentPage: 9 });
    expect(prev.currentPage).toBe(1);
  });
});
