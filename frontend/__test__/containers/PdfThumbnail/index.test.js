import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../helpers/redux";
import PdfThumbnailContainer from "../../../containers/PdfThumbnail";
import { scrollToDom } from "../../../helpers/dom";

jest.mock("react-redux");
jest.mock("../../../helpers/dom", () => ({
  scrollToDom: jest.fn(),
}));
jest.mock(
  "../../../components/PdfThumbnail",
  () =>
    function PdfThumbnailStub(props) {
      return (
        <div data-testid="pdf-thumbnail-stub">
          <span data-testid="mode">{props.mode}</span>
          <span data-testid="is-collapse">{String(props.isCollapse)}</span>
          <span data-testid="current-page">{props.currentPage}</span>
          <span data-testid="page-visible">{props.pageVisible.join(",")}</span>
          <button onClick={props.onPanelOn}>panel-on</button>
          <button onClick={props.onPanelOff}>panel-off</button>
          <button onClick={() => props.onChangePage(2)}>change-page</button>
          <button onClick={() => props.onModeSelect("fields")}>
            select-fields
          </button>
          <button onClick={() => props.onModeSelect("myFields")}>
            select-my-fields
          </button>
          <button onClick={() => props.onModeSelect("all")}>select-all</button>
        </div>
      );
    },
);

describe("containers PdfThumbnail", () => {
  mockReduxBeforeAll();

  const baseState = (overrides = {}) => ({
    sign: {
      isEnvelope: false,
      fileFocus: null,
      isExpired: false,
      taskBlocks: [],
      pageInvolvers: {},
      pdf: {},
    },
    create: {
      isEnvelope: false,
      fileFocus: null,
    },
    pdf: {
      totalPage: 3,
    },
    ...overrides,
  });

  it("should render nothing when there is no total page", () => {
    mockRedux(
      baseState({
        pdf: { totalPage: 0 },
      }),
    );

    const { container } = setup(<PdfThumbnailContainer />);

    expect(container).toBeEmptyDOMElement();
  });

  it("should render the pdf thumbnail with all pages visible by default", () => {
    mockRedux(baseState());

    const { screen } = setup(<PdfThumbnailContainer />);

    expect(screen.getByTestId("pdf-thumbnail-stub")).toBeInTheDocument();
    expect(screen.getByTestId("mode")).toHaveTextContent("all");
    expect(screen.getByTestId("page-visible")).toHaveTextContent("1,2,3");
  });

  it("should scroll to the page container when a page is selected", async () => {
    mockRedux(baseState());
    const { screen, user } = setup(<PdfThumbnailContainer />);

    await user.click(screen.getByText("change-page"));

    expect(scrollToDom).toHaveBeenCalledWith("pageContainer2");
    expect(screen.getByTestId("current-page")).toHaveTextContent("2");
  });

  it("should scroll to the active thumbnail when the panel is opened", async () => {
    mockRedux(baseState());
    const { screen, user } = setup(<PdfThumbnailContainer />);

    await user.click(screen.getByText("panel-on"));

    expect(scrollToDom).toHaveBeenCalledWith("thumb_1");
  });

  it("should filter visible pages to task pages when the fields mode is selected", async () => {
    mockRedux(
      baseState({
        sign: {
          isEnvelope: false,
          fileFocus: null,
          isExpired: false,
          taskBlocks: [],
          pageInvolvers: { page_1: [], page_3: [] },
          pdf: {},
        },
      }),
    );
    const { screen, user } = setup(<PdfThumbnailContainer />);

    await user.click(screen.getByText("select-fields"));

    expect(screen.getByTestId("mode")).toHaveTextContent("fields");
    expect(screen.getByTestId("page-visible")).toHaveTextContent("1,3");
  });

  it("should filter visible pages to my task pages when the myFields mode is selected", async () => {
    mockRedux(
      baseState({
        sign: {
          isEnvelope: false,
          fileFocus: null,
          isExpired: false,
          taskBlocks: [
            {
              isMyTurn: true,
              status: "processing",
              blocks: [{ page: "2" }, { page: "1" }],
            },
          ],
          pageInvolvers: {},
          pdf: {},
        },
      }),
    );
    const { screen, user } = setup(<PdfThumbnailContainer />);

    await user.click(screen.getByText("select-my-fields"));

    expect(screen.getByTestId("mode")).toHaveTextContent("myFields");
    expect(screen.getByTestId("page-visible")).toHaveTextContent("1,2");
  });

  it("should reset to the my-fields visible pages back to all pages when the all mode is selected", async () => {
    mockRedux(baseState());
    const { screen, user } = setup(<PdfThumbnailContainer />);

    await user.click(screen.getByText("select-fields"));
    await user.click(screen.getByText("select-all"));

    expect(screen.getByTestId("mode")).toHaveTextContent("all");
    expect(screen.getByTestId("page-visible")).toHaveTextContent("1,2,3");
  });

  it("should reset the active thumbnail and scroll to the first page when fileFocus changes in envelope mode", () => {
    mockRedux(
      baseState({
        sign: {
          isEnvelope: true,
          fileFocus: { fileId: "file-1" },
          isExpired: false,
          taskBlocks: [],
          pageInvolvers: {},
          pdf: {},
        },
        create: { isEnvelope: true, fileFocus: { fileId: "file-1" } },
      }),
    );
    const { rerender, screen } = setup(<PdfThumbnailContainer />);

    scrollToDom.mockClear();

    mockRedux(
      baseState({
        sign: {
          isEnvelope: true,
          fileFocus: { fileId: "file-2" },
          isExpired: false,
          taskBlocks: [],
          pageInvolvers: {},
          pdf: {},
        },
        create: { isEnvelope: true, fileFocus: { fileId: "file-2" } },
      }),
    );
    rerender(<PdfThumbnailContainer />);

    expect(scrollToDom).toHaveBeenCalledWith("pageContainer1");
    expect(screen.getByTestId("current-page")).toHaveTextContent("1");
  });
});
