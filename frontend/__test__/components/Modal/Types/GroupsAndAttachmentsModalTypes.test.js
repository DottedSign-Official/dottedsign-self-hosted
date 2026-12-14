import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import CAEdit from "../../../../components/Modal/Types/CAEdit";
import CheckConfirm from "../../../../components/Modal/Types/CheckConfirm";
import SigningGroup from "../../../../components/Modal/Types/SigningGroup";
import SigningGroupImport from "../../../../components/Modal/Types/SigningGroupImport";
import AttachmentUpload from "../../../../components/Modal/Types/AttachmentUpload";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));
jest.mock(
  "../../../../components/Icon",
  () =>
    function Icon() {
      return <span data-testid="icon" />;
    },
);
jest.mock(
  "../../../../components/Button",
  () =>
    function Button({ children, handleEvent, type }) {
      return (
        <button disabled={type === "disabled"} onClick={handleEvent}>
          {children}
        </button>
      );
    },
);
jest.mock(
  "../../../../components/ButtonWithLoading",
  () =>
    function ButtonWithLoading({ children, handleEvent, type }) {
      return (
        <button disabled={type === "disabled"} onClick={handleEvent}>
          {children}
        </button>
      );
    },
);
jest.mock(
  "../../../../components/Checkbox",
  () =>
    function Checkbox({ isChecked, onToggle }) {
      return (
        <input
          aria-label="checkbox"
          type="checkbox"
          checked={isChecked}
          onChange={onToggle}
        />
      );
    },
);
jest.mock(
  "../../../../components/Textarea",
  () =>
    function Textarea({ onSubmit, placeholder }) {
      return (
        <textarea
          aria-label={placeholder}
          onChange={(event) => onSubmit(event.target.value)}
        />
      );
    },
);
jest.mock(
  "../../../../components/LoadingComponent",
  () =>
    function Loading() {
      return <span>loading</span>;
    },
);
jest.mock(
  "../../../../containers/Input",
  () =>
    function Input({ value, onSubmit, placeholder }) {
      return (
        <input
          aria-label={placeholder}
          value={value}
          onChange={(event) => onSubmit?.(event.target.value)}
        />
      );
    },
);
jest.mock(
  "../../../../containers/ListAssignes",
  () =>
    function Signers() {
      return <div data-testid="signers" />;
    },
);
jest.mock(
  "../../../../containers/Dropzone",
  () =>
    function Dropzone({ setFiles }) {
      return (
        <button
          onClick={() =>
            setFiles([
              {
                preview: "preview",
                file: { name: "upload.pdf", type: "application/pdf" },
              },
            ])
          }
        >
          dropzone
        </button>
      );
    },
);
jest.mock(
  "../../../../components/Modal/Types/CAEdit/Form",
  () =>
    function CAEditForm({ handleDelete, handleCheckMember }) {
      return (
        <>
          <button onClick={handleDelete}>delete-ca</button>
          <button onClick={handleCheckMember}>members</button>
        </>
      );
    },
);
jest.mock(
  "../../../../components/Modal/Types/SigningGroupImport/Groups",
  () =>
    function Groups({ setGroupFocus }) {
      return (
        <button
          onClick={() =>
            setGroupFocus({ quantity: 1, details: [], has_order: true })
          }
        >
          select-group
        </button>
      );
    },
);
jest.mock(
  "../../../../components/Modal/Types/AttachmentUpload/FileIcon",
  () =>
    function FileIcon() {
      return <span>file-icon</span>;
    },
);
jest.mock("../../../../helpers/customHooks", () => ({
  useCommonValidators: () => ({
    requiredValidator: () => null,
    emailValidator: () => null,
    trimValidator: () => null,
  }),
  useFormValidations: () => ({
    validate: jest.fn(),
    validateAll: () => true,
    formErrors: { name: null, clusterId: null, email: null, token: null },
  }),
}));
jest.mock("../../../../helpers/signingGroup", () => ({
  getCompleteSigners: jest.fn(async () => [
    { uid: "signer-1", action: "sign" },
  ]),
  getImportUidTransfer: jest.fn(() => [{ uid: "signer-1", action: "sign" }]),
}));

const makeState = (overrides = {}) => ({
  admin: {
    isLoading: false,
    systemCADetail: {
      id: "ca-1",
      name: "CA name",
      cluster_id: "cluster-1",
      email: "ca@example.com",
      token: "token-1",
      members: [],
    },
  },
  sign: {
    isLoading: false,
    attachments: [
      {
        attachment_id: "att-1",
        file_name: "required.pdf",
        force: true,
        file: null,
      },
    ],
    reviewResults: null,
    isEnvelope: false,
    fileFocus: { fileId: "file-1" },
    ...overrides.sign,
  },
  settings: { isLoading: false },
  modalCache: {
    isSigningGroupCreate: true,
    isSigningGroupReadOnly: false,
    signingGroupId: null,
    signingGroupName: "Group",
    signingGroupDesc: "Description",
    signingGroupIsOrder: false,
    signingGroupSigners: [{ uid: "signer-1", action: "sign" }],
    signingGroupImportShouldHint: false,
    SigningGroupImportGroups: [],
    SigningGroupImportPages: 1,
    SigningGroupImportPage: 1,
    isEnvelope: false,
  },
  auth: { user: { email: "owner@example.com" } },
  create: {
    templateId: null,
    isImportedTemplateReadOnly: false,
    assignes: [{ stage_type: "sign" }],
  },
  ...overrides,
});

mockReduxBeforeAll();

describe("groups and attachments modal types", () => {
  it("should load CA edit data and open member/delete flows", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <CAEdit onModalClose={onModalClose} data={{ id: "ca-1", user: {} }} />,
    );
    await user.click(screen.getByText("members"));
    await user.click(screen.getByText("delete-ca"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "open_modal" }),
    );
  });

  it("should accept attachment review and submit the review payload", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <CheckConfirm
        onModalClose={jest.fn()}
        data={{
          fields: [{ pdf_object_id: "field-1", accepted: false }],
          attachments: [{ attachment_id: "att-1", accepted: false }],
        }}
      />,
    );
    await user.click(screen.getAllByRole("checkbox")[0]);
    await user.type(
      screen.getByLabelText("label_check_message_comment"),
      "Please revise",
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "post_check" }),
    );
  });

  it("should create a signing group and clear its cache on cancel", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <SigningGroup onModalClose={onModalClose} />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "POST_SIGNING_GROUP" }),
    );
    await user.click(screen.getByText("btn_cancel"));
    expect(dispatch).toHaveBeenCalledWith({
      type: "CLEAR_SIGNING_GROUP_PARAMS",
    });
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should import a selected signing group", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <SigningGroupImport onModalClose={onModalClose} />,
    );
    await user.click(screen.getByText("select-group"));
    await user.click(screen.getByText("btn_continue"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "setIsOrder" }),
    );
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "setAssignes" }),
    );
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should upload an attachment", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <AttachmentUpload onModalClose={onModalClose} />,
    );
    await user.click(screen.getByText("dropzone"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "set_attachments_uploaded" }),
    );
  });

  it("should confirm an existing attachment", async () => {
    const dispatch = mockRedux(
      makeState({
        sign: {
          attachments: [
            {
              attachment_id: "att-1",
              file_name: "required.pdf",
              force: true,
              file: { name: "existing.pdf", type: "application/pdf" },
            },
          ],
        },
      }),
    );
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <AttachmentUpload onModalClose={onModalClose} />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "open_modal" }),
    );
  });
});
