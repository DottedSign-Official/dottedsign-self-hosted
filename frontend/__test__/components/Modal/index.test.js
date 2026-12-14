import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../helpers/setup";
import Modal from "../../../components/Modal";
import { MODAL_TYPE } from "../../../constants/constants";

jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

jest.mock("../../../helpers/scrollLock", () => jest.fn());

// NOTE: Modal/index.js eagerly imports every Modal Types component at module

jest.mock(
  "../../../components/Modal/Types/Confirm",
  () =>
    function Confirm({ onModalClose, onModalSubmit, data }) {
      return (
        <div data-testid="modal-confirm">
          <span data-testid="modal-confirm-data">{JSON.stringify(data)}</span>
          <button onClick={onModalClose}>close</button>
          <button onClick={onModalSubmit}>submit</button>
        </div>
      );
    },
);

jest.mock(
  "../../../components/Modal/Types/TextInput",
  () =>
    function TextInput() {
      return <div data-testid="modal-text-input" />;
    },
);

jest.mock(
  "../../../components/Modal/Types/FileDelete",
  () =>
    function FileDelete() {
      return <div data-testid="modal-file-delete" />;
    },
);

// NOTE: stub every other Modal Types sibling (see comment above).
jest.mock(
  "../../../components/Modal/Types/AccountEdit",
  () =>
    function AccountEditStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/AccountChangePassword",
  () =>
    function AccountChangePasswordStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ChangeNameConfirm",
  () =>
    function ChangeNameConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ChangePasswordConfirm",
  () =>
    function ChangePasswordConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CreateConfirm",
  () =>
    function CreateConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CheckConfirm",
  () =>
    function CheckConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CreateConfirmSS",
  () =>
    function CreateConfirmSSStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CreateConfirmTemplate",
  () =>
    function CreateConfirmTemplateStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CreateConfirmFrontDesk",
  () =>
    function CreateConfirmFrontDeskStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/PublicFormSignerInfo",
  () =>
    function PublicFormSignerInfoStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/PublicFormCsv",
  () =>
    function PublicFormCsvStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CreateLeaveConfirm",
  () =>
    function CreateLeaveConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/DeclineToSign",
  () =>
    function DeclineToSignStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/FileInfo",
  () =>
    function FileInfoStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/FileRename",
  () =>
    function FileRenameStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ManageSigners",
  () =>
    function ManageSignersStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SignDeleteConfirm",
  () =>
    function SignDeleteConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SignhereConfirm",
  () =>
    function SignhereConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/OtpVerify",
  () =>
    function OtpVerifyStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TaskInfoUpdate",
  () =>
    function TaskInfoUpdateStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/NotifyOwner",
  () =>
    function NotifyOwnerStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ChangeSigner",
  () =>
    function ChangeSignerStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ChangeOwner",
  () =>
    function ChangeOwnerStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/OrganizationModifyAdmin",
  () =>
    function OrganizationModifyAdminStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/AttachmentField",
  () =>
    function AttachmentFieldStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TemplateDel",
  () =>
    function TemplateDelStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TemplateRename",
  () =>
    function TemplateRenameStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TemplateSelection",
  () =>
    function TemplateSelectionStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TemplateChangeCode",
  () =>
    function TemplateChangeCodeStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TemplateCopy",
  () =>
    function TemplateCopyStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/AttachmentUpload",
  () =>
    function AttachmentUploadStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/LabelManagement",
  () =>
    function LabelManagementStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/LangChange",
  () =>
    function LangChangeStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SenderMessage",
  () =>
    function SenderMessageStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/StampCreator",
  () =>
    function StampCreatorStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/FieldProperty",
  () =>
    function FieldPropertyStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/FieldPropertyGroup",
  () =>
    function FieldPropertyGroupStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ImageProcessing",
  () =>
    function ImageProcessingStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/FieldPropertySigner",
  () =>
    function FieldPropertySignerStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/NotifyHotkeys",
  () =>
    function NotifyHotkeysStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SignerPermissions",
  () =>
    function SignerPermissionsStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SignerCombineConfirm",
  () =>
    function SignerCombineConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/GroupCreate",
  () =>
    function GroupCreateStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/GroupMemberDelConfirm",
  () =>
    function GroupMemberDelConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/UserInvite",
  () =>
    function UserInviteStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/DeclineReason",
  () =>
    function DeclineReasonStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/Label",
  () =>
    function LabelStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/LabelDeleteConfirm",
  () =>
    function LabelDeleteConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/BackgroundRemovalConfirm",
  () =>
    function BackgroundRemovalConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SignerSettings",
  () =>
    function SignerSettingsStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/AuthMethod",
  () =>
    function AuthMethodStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/AuthIdentity",
  () =>
    function AuthIdentityStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ChtVerify",
  () =>
    function ChtVerifyStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CACreate",
  () =>
    function CACreateStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CAEdit",
  () =>
    function CAEditStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SystemCAMember",
  () =>
    function SystemCAMemberStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/Consent",
  () =>
    function ConsentStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/KioskSignerInfo",
  () =>
    function KioskSignerInfoStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/InterLocking",
  () =>
    function InterLockingStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/PreviewShareLink",
  () =>
    function PreviewShareLinkStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/RolesMore",
  () =>
    function RolesMoreStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SignerSettingsFd",
  () =>
    function SignerSettingsFdStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TemplateAdminShare",
  () =>
    function TemplateAdminShareStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/DeleteTemplateAdminShare",
  () =>
    function DeleteTemplateAdminShareStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/AttachmentViewer",
  () =>
    function AttachmentViewerStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/RoleModal",
  () =>
    function RoleModalStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/EditTemplateDocuments",
  () =>
    function EditTemplateDocumentsStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TaskResend",
  () =>
    function TaskResendStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SaveAsTemplate",
  () =>
    function SaveAsTemplateStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/OpenLink",
  () =>
    function OpenLinkStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ReviewComplete",
  () =>
    function ReviewCompleteStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CheckerMsg",
  () =>
    function CheckerMsgStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/ReviewPassedConfirm",
  () =>
    function ReviewPassedConfirmStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SigningGroup",
  () =>
    function SigningGroupStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SigningGroupDelete",
  () =>
    function SigningGroupDeleteStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SigningGroupRename",
  () =>
    function SigningGroupRenameStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SigningGroupShare",
  () =>
    function SigningGroupShareStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SigningGroupImport",
  () =>
    function SigningGroupImportStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SigningGroupDetails",
  () =>
    function SigningGroupDetailsStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/SigningGroupOverwrite",
  () =>
    function SigningGroupOverwriteStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/TaskOnBackHint",
  () =>
    function TaskOnBackHintStub() {
      return null;
    },
);
jest.mock(
  "../../../components/Modal/Types/CompletionPassword",
  () =>
    function CompletionPasswordStub() {
      return null;
    },
);

Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: jest.fn().mockReturnValue({ matches: false }),
});

const scrollLock = require("../../../helpers/scrollLock");

describe("Modal", () => {
  beforeEach(() => {
    scrollLock.mockClear();
  });

  it("should render the modal type component matching the given modalType.", () => {
    const { screen } = setup(
      <Modal
        modalType={MODAL_TYPE.confirm}
        onModalClose={jest.fn()}
        onModalSubmit={jest.fn()}
        data={{}}
      />,
    );

    expect(screen.getByTestId("modal-confirm")).toBeInTheDocument();
    expect(screen.queryByTestId("modal-text-input")).not.toBeInTheDocument();
    expect(screen.queryByTestId("modal-file-delete")).not.toBeInTheDocument();
  });

  it("should render a different modal type component when modalType changes.", () => {
    const { screen } = setup(
      <Modal
        modalType={MODAL_TYPE.textInput}
        onModalClose={jest.fn()}
        onModalSubmit={jest.fn()}
        data={{}}
      />,
    );

    expect(screen.getByTestId("modal-text-input")).toBeInTheDocument();
    expect(screen.queryByTestId("modal-confirm")).not.toBeInTheDocument();
  });

  it("should render another modal type component for a third modalType.", () => {
    const { screen } = setup(
      <Modal
        modalType={MODAL_TYPE.fileDelete}
        onModalClose={jest.fn()}
        onModalSubmit={jest.fn()}
        data={{}}
      />,
    );

    expect(screen.getByTestId("modal-file-delete")).toBeInTheDocument();
  });

  it("should pass onModalClose, onModalSubmit and data down to the rendered modal type component.", async () => {
    const onModalCloseMock = jest.fn();
    const onModalSubmitMock = jest.fn();
    const data = { foo: "bar" };

    const { screen, user } = setup(
      <Modal
        modalType={MODAL_TYPE.confirm}
        onModalClose={onModalCloseMock}
        onModalSubmit={onModalSubmitMock}
        data={data}
      />,
    );

    expect(screen.getByTestId("modal-confirm-data")).toHaveTextContent(
      JSON.stringify(data),
    );

    await user.click(screen.getByText("close"));
    expect(onModalCloseMock).toHaveBeenCalled();

    await user.click(screen.getByText("submit"));
    expect(onModalSubmitMock).toHaveBeenCalled();
  });

  it("should lock the body scroll for the modal scrollable target.", () => {
    setup(
      <Modal
        modalType={MODAL_TYPE.confirm}
        onModalClose={jest.fn()}
        onModalSubmit={jest.fn()}
        data={{}}
      />,
    );

    expect(scrollLock).toHaveBeenCalledWith({
      targetId: "modal-body-scrollable",
    });
  });

  it.each([["not-a-real-modal-type"], [undefined]])(
    "should render nothing when modalType is %p (no matching modal type component).",
    (modalType) => {
      // NOTE: real content renders through Portal into document.body (see

      const { container } = setup(
        <Modal
          modalType={modalType}
          onModalClose={jest.fn()}
          onModalSubmit={jest.fn()}
          data={{}}
        />,
      );

      expect(container).toBeEmptyDOMElement();
      expect(document.body.querySelector(".portal")).not.toBeInTheDocument();
    },
  );
});
