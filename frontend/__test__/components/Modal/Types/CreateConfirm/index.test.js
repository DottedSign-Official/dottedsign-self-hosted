import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../../helpers/redux";
import { mockRouterBeforeAll, mockRouter } from "../../../../helpers/router";
import CreateConfirm from "../../../../../components/Modal/Types/CreateConfirm";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));
jest.mock("next/router");
jest.mock(
  "../../../../../components/Modal/Types/CreateConfirm/component",
  () =>
    function CreateConfirmComponentStub(props) {
      return (
        <div data-testid="create-confirm-component">
          <button onClick={props.onConfirm}>stub-confirm</button>
          <button onClick={props.onDraft}>stub-draft</button>
        </div>
      );
    },
);

describe("Modal Types CreateConfirm (container)", () => {
  mockReduxBeforeAll();
  mockRouterBeforeAll();

  beforeEach(() => {
    mockRouter({ pathname: "/create-task/details", push: jest.fn() });
  });

  const assignes = [
    { uid: "u1", email: "a@x.com", action: "sign", verify: [] },
  ];

  const mockState = (overrides = {}) => ({
    auth: {
      user: {
        id: "owner-1",
        email: "user@example.com",
        forget_remind: true,
        expire_remind: true,
        remind_days_before_expire: 3,
        force_receiver_otp: false,
        preference: { receiver_lang: "en" },
      },
    },
    create: {
      isLoading: false,
      envelopeId: null,
      taskId: null,
      envelopeName: "envelope",
      fileName: "file.pdf",
      files: [{ fileId: "f-1" }],
      fileList: [{ fileId: "f-1", fileName: "file.pdf" }],
      isOrder: false,
      forget_remind: true,
      need_otp_verify: false,
      deadline: null,
      expire_remind: true,
      remind_days_before_expire: 3,
      receiver_lang: "en",
      message: null,
      assignes,
      assigneesWarnings: [],
      references: [],
      stages: [],
      fieldGroups: [],
      isModify: false,
      attachments: [],
      labels: [],
      msgRequestReceivers: [],
      msgCompletedReceivers: [],
      completedMessage: null,
      completedReferences: [],
      ccInfos: [],
      description: null,
      stopByDeadline: false,
      stopDeadline: null,
      stopByResponseCount: false,
      responseCount: null,
      formId: null,
      isPublicForm: false,
      publicFormSentCount: null,
      is_encrypted: false,
      completion_password: "",
      ...overrides,
    },
  });

  it("should render CreateConfirm component with props.", () => {
    mockRedux(mockState());

    const { screen } = setup(<CreateConfirm onModalClose={jest.fn()} />);

    expect(screen.getByTestId("create-confirm-component")).toBeInTheDocument();
  });

  it("should dispatch postCreate on confirm click for new task.", async () => {
    const dispatchMock = mockRedux(mockState());

    const { screen, user } = setup(<CreateConfirm onModalClose={jest.fn()} />);

    await user.click(screen.getByText("stub-confirm"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "postCreate",
        data: expect.objectContaining({
          uid: "owner-1",
          file_name: "file.pdf",
          has_order: false,
        }),
      }),
    );
  });

  it("should dispatch postDraftToCreate on confirm click when draft exists.", async () => {
    const dispatchMock = mockRedux(mockState({ taskId: "task-1" }));

    const { screen, user } = setup(<CreateConfirm onModalClose={jest.fn()} />);

    await user.click(screen.getByText("stub-confirm"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "postDraftToCreate",
        data: expect.objectContaining({ taskId: "task-1" }),
      }),
    );
  });

  it("should dispatch postDraft on draft click for new task.", async () => {
    const dispatchMock = mockRedux(mockState());

    const { screen, user } = setup(<CreateConfirm onModalClose={jest.fn()} />);

    await user.click(screen.getByText("stub-draft"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "postDraft",
      }),
    );
  });

  it("should initialize socket on confirm click when no taskId exists.", async () => {
    const dispatchMock = mockRedux(mockState());

    const { screen, user } = setup(<CreateConfirm onModalClose={jest.fn()} />);

    await user.click(screen.getByText("stub-confirm"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "INITIALIZE_WEB_SOCKETS_CHANNEL",
      }),
    );
  });
});
