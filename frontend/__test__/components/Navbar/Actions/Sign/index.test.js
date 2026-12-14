import "@testing-library/jest-dom";
import React from "react";
import { act } from "@testing-library/react";
import { setup } from "../../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../../helpers/redux";
import StatusSign from "../../../../../components/Navbar/Actions/Sign";
import * as domHelper from "../../../../../helpers/dom";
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
      return <span data-testid="icon" data-type={type} data-src={src} />;
    },
);
jest.mock("../../../../../helpers/dom", () => ({
  scrollToDom: jest.fn(),
}));

describe("Navbar Actions Sign (StatusSign)", () => {
  mockReduxBeforeAll();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const defaultSignState = {
    appliedSigns: [],
    attachments: [],
    fileFocus: { fileId: "file-1", fileUrl: "url-1" },
    fileList: [{ fileId: "file-1", fileUrl: "url-1" }],
    isEnvelope: false,
    reviewResults: null,
    reviewedMessage: null,
    allFilesInvolvers: [],
    taskBlocks: [
      {
        stageId: "stage-1",
        status: "processing",
        isMyTurn: true,
        blocks: [
          {
            id: "blk-1",
            page: 1,
            coord: [0, 0, 100, 100],
            options: { force: true },
          },
        ],
      },
    ],
  };

  const defaultPdfState = {
    isRenderDone: true,
  };

  it("should render empty when no blocks required and display 0/0.", () => {
    mockRedux({
      sign: { ...defaultSignState, taskBlocks: [] },
      pdf: defaultPdfState,
    });

    const { screen } = setup(
      <StatusSign data={{ colorId: 1, requiredIds: [] }} />,
    );
    expect(screen.getByText("0/0")).toBeInTheDocument();
  });

  it("should render guide text and next button when signature is not finished.", async () => {
    mockRedux({
      sign: defaultSignState,
      pdf: defaultPdfState,
    });

    const { screen, user } = setup(
      <StatusSign data={{ colorId: 1, requiredIds: ["blk-1"] }} />,
    );

    expect(screen.getByText("0/1")).toBeInTheDocument();
    const nextBtn = screen.getByText("guide_sign_btn_next");
    expect(nextBtn).toBeInTheDocument();

    await user.click(nextBtn);
    expect(domHelper.scrollToDom).toHaveBeenCalledWith("signInput-blk-1", true);
  });

  it("should render finish button and trigger signhereConfirm modal on click when all signatures filled.", async () => {
    const dispatchMock = mockRedux({
      sign: {
        ...defaultSignState,
        appliedSigns: [
          {
            id: "blk-1",
            options: { force: true },
            obj: { raw: "data:image/png" },
          },
        ],
      },
      pdf: defaultPdfState,
    });

    const { screen, user } = setup(
      <StatusSign data={{ colorId: 1, requiredIds: ["blk-1"] }} />,
    );

    expect(screen.getByText("1/1")).toBeInTheDocument();
    const finishBtn = screen.getByText("guide_sign_btn_finish");
    expect(finishBtn).toBeInTheDocument();

    await user.click(finishBtn);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: {
          modalType: MODAL_TYPE.signhereConfirm,
        },
      }),
    );
  });

  it("should render attachment button when attachments exist and handle click.", async () => {
    const dispatchMock = mockRedux({
      sign: {
        ...defaultSignState,
        attachments: [{ id: "att-1" }],
        appliedSigns: [
          {
            id: "blk-1",
            options: { force: true },
            obj: { raw: "data:image/png" },
          },
        ],
      },
      pdf: defaultPdfState,
    });

    const { screen, user } = setup(
      <StatusSign data={{ colorId: 1, requiredIds: ["blk-1"] }} />,
    );

    const attaBtn = screen.getByText("guide_attachment");
    expect(attaBtn).toBeInTheDocument();

    await user.click(attaBtn);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: {
          modalType: MODAL_TYPE.attachmentUpload,
        },
      }),
    );
  });

  it("should support envelope mode with multiple files and next file flow.", async () => {
    const dispatchMock = mockRedux({
      sign: {
        ...defaultSignState,
        isEnvelope: true,
        fileFocus: { fileId: "file-1", fileUrl: "url-1" },
        fileList: [
          { fileId: "file-1", fileUrl: "url-1" },
          { fileId: "file-2", fileUrl: "url-2" },
        ],
        taskBlocks: [
          {
            stageId: "stage-1",
            status: "processing",
            isMyTurn: true,
            blocks: [
              {
                id: "blk-1",
                taskId: "file-1",
                page: 1,
                coord: [0, 0, 100, 100],
                options: { force: true },
              },
              {
                id: "blk-2",
                taskId: "file-2",
                page: 1,
                coord: [0, 0, 100, 100],
                options: { force: true },
              },
            ],
          },
        ],
        appliedSigns: [
          {
            id: "blk-1",
            taskId: "file-1",
            options: { force: true },
            obj: { raw: "data:image/png" },
          },
        ],
      },
      pdf: defaultPdfState,
    });

    const { screen, user } = setup(
      <StatusSign data={{ colorId: 1, requiredIds: ["blk-1"] }} />,
    );

    const nextFileBtn = screen.getByText("guide_sign_file_next");
    expect(nextFileBtn).toBeInTheDocument();

    await user.click(nextFileBtn);
    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "set_file_focus",
      }),
    );
  });

  it("should open checkerMsg modal when reviewedMessage exists.", () => {
    const dispatchMock = mockRedux({
      sign: {
        ...defaultSignState,
        reviewResults: { reviewed_fields: [] },
        reviewedMessage: "Please check this field again",
      },
      pdf: defaultPdfState,
    });

    setup(<StatusSign data={{ colorId: 1, requiredIds: ["blk-1"] }} />);

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: {
          modalType: MODAL_TYPE.checkerMsg,
          modalData: { msg: "Please check this field again" },
        },
      }),
    );
  });

  describe("reviewed fields portal", () => {
    let portalContainer;

    beforeEach(() => {
      jest.useFakeTimers();
      portalContainer = document.createElement("div");
      portalContainer.id = "signInput-pdf-obj-1";
      document.body.appendChild(portalContainer);
    });

    afterEach(() => {
      portalContainer.remove();
      jest.useRealTimers();
    });

    it("renders accepted indicator when review results contain fields.", () => {
      mockRedux({
        sign: {
          ...defaultSignState,
          appliedSigns: [{ id: "blk-1", options: { force: true }, obj: {} }],
          reviewResults: {
            reviewed_fields: [
              {
                pdf_object_id: "pdf-obj-1",
                accepted: true,
                field_type: "text",
              },
            ],
          },
        },
        pdf: defaultPdfState,
      });

      setup(<StatusSign data={{ colorId: 1, requiredIds: ["blk-1"] }} />);

      act(() => {
        jest.advanceTimersByTime(600);
      });

      expect(
        portalContainer.querySelector('[data-type="accepted"]'),
      ).toBeInTheDocument();
    });
  });
});
