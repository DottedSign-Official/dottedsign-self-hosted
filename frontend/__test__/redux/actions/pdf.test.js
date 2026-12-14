import * as actions from "../../../redux/actions/pdf";
import * as types from "../../../constants/pdfTypes";

const actionCases = [
  ["setDocument", ["doc1"], { type: types.SET_DOCUMENT, doc: "doc1" }],
  [
    "setViewport",
    [{ viewport: ["v1"] }],
    { type: types.SET_VIEWPORT, payload: { viewport: ["v1"] } },
  ],
  ["setCurrentPage", [3], { type: types.SET_CURRENT_PAGE, currentPage: 3 }],
  ["setTotalPage", [10], { type: types.SET_TOTAL_PAGE, totalPage: 10 }],
  [
    "setIsRenderDone",
    [{ isRenderDone: true }],
    { type: types.SET_IS_RENDER_DONE, payload: { isRenderDone: true } },
  ],
  ["resetPdf", [], { type: types.RESET_PDF }],
  ["setIsMobile", [true], { type: types.SET_IS_MOBILE, payload: true }],
  ["setThumbnails", [["t1"]], { type: types.SET_THUMBNAILS, payload: ["t1"] }],
  [
    "setToRenderPages",
    [[1, 2]],
    { type: types.SET_TO_RENDER_PAGES, payload: [1, 2] },
  ],
];

describe("pdf actions", () => {
  it.each(actionCases)("should create %s action", (name, args, expected) => {
    expect(actions[name](...args)).toEqual(expected);
  });
});
