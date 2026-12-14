import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../../helpers/redux";
import StatusReview from "../../../../../components/Navbar/Actions/Review";
import { MODAL_TYPE } from "../../../../../constants/constants";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));
jest.mock(
  "../../../../../components/Icon",
  () =>
    function Icon({ type, src }) {
      return (
        <span
          data-testid={`icon-${type || src}`}
          data-type={type}
          data-src={src}
        />
      );
    },
);

describe("Navbar Actions Review (StatusReview)", () => {
  mockReduxBeforeAll();

  let hintContainer;
  beforeEach(() => {
    jest.clearAllMocks();
    hintContainer = document.createElement("div");
    hintContainer.id = "hint_reviewing";
    document.body.appendChild(hintContainer);
  });

  afterEach(() => {
    hintContainer.remove();
  });

  const defaultPdfState = {
    isRenderDone: true,
    viewport: [{ width: 800, height: 1000 }],
    scale: 1,
  };

  const defaultSignState = {
    reviewFields: [
      {
        pdf_object_id: "field-1",
        page: 1,
        coord: [0, 0, 100, 100],
        seq: 1,
        accepted: null,
      },
      {
        pdf_object_id: "field-2",
        page: 1,
        coord: [0, 150, 100, 250],
        seq: 1,
        accepted: null,
      },
    ],
    reviewedMessage: null,
    viewable_attachments: [],
  };

  it("should return null if reviewFields or isRenderDone is not ready.", () => {
    mockRedux({
      pdf: { isRenderDone: false },
      sign: { reviewFields: null },
    });

    const { container } = setup(<StatusReview />);
    expect(container.firstChild).toBeNull();
  });

  it("should render progress count and pass_all button in hint panel.", async () => {
    mockRedux({
      pdf: defaultPdfState,
      sign: defaultSignState,
    });

    const { screen, user } = setup(<StatusReview />);

    expect(screen.getByText("0 / 2")).toBeInTheDocument();
    expect(screen.getByText("guide_sign_btn_next")).toBeInTheDocument();

    const passAllBtn = screen.getByText("pass_all");
    expect(passAllBtn).toBeInTheDocument();

    await user.click(passAllBtn);
    expect(screen.getByText("2 / 2")).toBeInTheDocument();
  });

  it("should trigger checkConfirm modal when finish button is clicked on all completed.", async () => {
    const dispatchMock = mockRedux({
      pdf: defaultPdfState,
      sign: {
        ...defaultSignState,
        reviewFields: [
          {
            pdf_object_id: "field-1",
            page: 1,
            coord: [0, 0, 100, 100],
            seq: 1,
            accepted: true,
          },
        ],
      },
    });

    const { screen, user } = setup(<StatusReview />);

    const finishBtn = screen.getByText("guide_sign_btn_finish");
    expect(finishBtn).toBeInTheDocument();

    await user.click(finishBtn);

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          modalType: MODAL_TYPE.checkConfirm,
        }),
      }),
    );
  });

  it("should open checkerMsg modal when reviewedMessage exists.", () => {
    const dispatchMock = mockRedux({
      pdf: defaultPdfState,
      sign: {
        ...defaultSignState,
        reviewedMessage: "Review comments",
      },
    });

    setup(<StatusReview />);

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          modalType: MODAL_TYPE.checkerMsg,
          modalData: { msg: "Review comments", isReviewing: true },
        }),
      }),
    );
  });
});
