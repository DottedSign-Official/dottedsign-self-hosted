import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../../helpers/setup";
import CreateConfirmComponent from "../../../../../components/Modal/Types/CreateConfirm/component";

jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));
jest.mock(
  "../../../../../components/Icon",
  () =>
    function Icon({ type }) {
      return <span data-testid={`icon-${type}`} />;
    },
);
jest.mock(
  "../../../../../containers/Tooltip",
  () =>
    function Tooltip() {
      return null;
    },
);
jest.mock(
  "../../../../../containers/CollapseContent",
  () =>
    function CollapseContent({ childHead, childBody }) {
      return (
        <div data-testid="collapse-content">
          <div>{childHead}</div>
          <div>{childBody}</div>
        </div>
      );
    },
);
jest.mock(
  "../../../../../containers/Select",
  () =>
    function Select() {
      return null;
    },
);
jest.mock(
  "../../../../../containers/SelectLabels",
  () =>
    function SelectLabels() {
      return null;
    },
);
jest.mock("../../../../../containers/License", () => {
  function LicenseWrapper({ children }) {
    return <div>{children}</div>;
  }
  return { LicenseWrapper };
});
jest.mock(
  "../../../../../components/ListAssignesView",
  () =>
    function ListAssignesView() {
      return <div data-testid="list-assignes" />;
    },
);
jest.mock(
  "../../../../../components/Modal/Types/CreateConfirm/CCList",
  () =>
    function CCList() {
      return <div data-testid="cc-list" />;
    },
);
jest.mock(
  "../../../../../components/Modal/Types/CreateConfirm/DateManual",
  () =>
    function DateManual() {
      return null;
    },
);
jest.mock(
  "../../../../../components/Modal/Types/CreateConfirm/Msg",
  () =>
    function Msg() {
      return <div data-testid="msg-section" />;
    },
);

describe("Modal Types CreateConfirm (component)", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const baseProps = {
    isLoading: false,
    isOrder: false,
    forget_remind: true,
    deadline: null,
    expire_remind: true,
    remind_days_before_expire: 3,
    receiver_lang: "en",
    myLabels: [],
    assignes: [{ uid: "u1", email: "a@x.com", action: "sign" }],
    ccInfos: [],
    isPublicForm: false,
    stopByDeadline: false,
    stopDeadline: null,
    stopByResponseCount: false,
    responseCount: null,
    formId: null,
    publicFormSentCount: null,
    message: null,
    completedMessage: null,
    references: [],
    completedReferences: [],
    msgRequestReceivers: [],
    msgCompletedReceivers: [],
    isModify: false,
    isPermissionsButton: false,
    onModalClose: jest.fn(),
    onSignerPermissions: jest.fn(),
    onSettingChange: jest.fn(),
    onLabelChange: jest.fn(),
    onAuthIdentity: jest.fn(),
    isEnvelope: false,
    isEncrypted: false,
    completionPassword: "",
    isEncryptionToggleDisabled: false,
    onEncryptedToggle: jest.fn(),
    setCompletionPassword: jest.fn(),
    onDraft: jest.fn(),
    onConfirm: jest.fn(),
    onSaveForm: jest.fn(),
    onPublishForm: jest.fn(),
  };

  it("should render draft and send buttons for normal task.", () => {
    const { screen } = setup(<CreateConfirmComponent {...baseProps} />);

    expect(screen.getByText("btn_draft")).toBeInTheDocument();
    expect(screen.getByText("btn_send")).toBeInTheDocument();
  });

  it("should call onConfirm when send button is clicked.", async () => {
    const { screen, user } = setup(<CreateConfirmComponent {...baseProps} />);

    await user.click(screen.getByText("btn_send"));

    expect(baseProps.onConfirm).toHaveBeenCalledTimes(1);
  });

  it("should call onDraft when draft button is clicked.", async () => {
    const { screen, user } = setup(<CreateConfirmComponent {...baseProps} />);

    await user.click(screen.getByText("btn_draft"));

    expect(baseProps.onDraft).toHaveBeenCalledTimes(1);
  });

  it("should render save/send buttons for public form.", () => {
    const { screen } = setup(
      <CreateConfirmComponent {...baseProps} isPublicForm={true} />,
    );

    expect(screen.getByText("btn_form_save")).toBeInTheDocument();
    expect(screen.getByText("btn_form_send")).toBeInTheDocument();
  });

  it("should disable buttons when response count is invalid for public form.", async () => {
    const { screen, user } = setup(
      <CreateConfirmComponent
        {...baseProps}
        isPublicForm={true}
        stopByResponseCount={true}
        responseCount="abc"
      />,
    );

    await user.click(screen.getByText("btn_form_send"));
    await user.click(screen.getByText("btn_form_save"));

    expect(baseProps.onPublishForm).not.toHaveBeenCalled();
    expect(baseProps.onSaveForm).not.toHaveBeenCalled();
  });
});
