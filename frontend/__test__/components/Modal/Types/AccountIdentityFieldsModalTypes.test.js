import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import AccountEdit from "../../../../components/Modal/Types/AccountEdit";
import AuthIdentity from "../../../../components/Modal/Types/AuthIdentity";
import FieldProperty from "../../../../components/Modal/Types/FieldProperty";
import AttachmentViewer from "../../../../components/Modal/Types/AttachmentViewer";
import OrganizationModifyAdmin from "../../../../components/Modal/Types/OrganizationModifyAdmin";
import SigningGroupShare from "../../../../components/Modal/Types/SigningGroupShare";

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
          checked={isChecked || false}
          onChange={onToggle}
        />
      );
    },
);
jest.mock(
  "../../../../components/SettingAvatar",
  () =>
    function SettingAvatar() {
      return <div>avatar</div>;
    },
);
jest.mock(
  "../../../../containers/Select",
  () =>
    function Select({ items, onSelectEvent }) {
      return <button onClick={() => onSelectEvent(items[0])}>language</button>;
    },
);
jest.mock(
  "../../../../containers/SelectAssignes",
  () =>
    function SelectAssignes() {
      return <div>assignee</div>;
    },
);
jest.mock(
  "../../../../containers/FieldId",
  () =>
    function FieldId() {
      return <div>field-id</div>;
    },
);
jest.mock(
  "../../../../components/FormatDate",
  () =>
    function FormatDate() {
      return <div>date-format</div>;
    },
);
jest.mock(
  "../../../../components/FormatSystemTime",
  () =>
    function FormatSystemTime() {
      return <div>system-time</div>;
    },
);
jest.mock(
  "../../../../components/DateFormatDropdowns",
  () =>
    function DateFormatDropdowns() {
      return <div>date-dropdown</div>;
    },
);
jest.mock(
  "../../../../components/TagNumber",
  () =>
    function TagNumber() {
      return <span>tag</span>;
    },
);
jest.mock(
  "../../../../components/ReviewTooltip",
  () =>
    function ReviewTooltip({ type }) {
      return <span>{type}</span>;
    },
);
jest.mock("../../../../containers/WindowWidth", () => (Component) => Component);
jest.mock(
  "../../../../containers/Dropzone",
  () =>
    function Dropzone({ setFiles }) {
      return (
        <button onClick={() => setFiles([{ preview: "logo" }])}>
          dropzone
        </button>
      );
    },
);
jest.mock(
  "../../../../components/SelectRoleShare",
  () =>
    function SelectRoleShare() {
      return <span>role-share</span>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/AuthIdentity/verify",
  () =>
    function Verify({ onCollapseToggle }) {
      return <button onClick={onCollapseToggle}>verify</button>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/FieldProperty/TextField",
  () =>
    function TextField() {
      return <div>text-field</div>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/FieldProperty/Properties/Font",
  () =>
    function Font() {
      return <div>font</div>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/FieldProperty/Properties/Placeholder",
  () =>
    function Placeholder() {
      return <div>placeholder</div>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/FieldProperty/Properties/Default",
  () =>
    function Default() {
      return <div>default-value</div>;
    },
);
jest.mock("../../../../helpers/license", () => ({
  useLicenseHook: () => true,
}));
jest.mock("../../../../apis/settings", () => ({
  getShareSigningGroup: jest.fn(async () => ({
    data: { group_share: { admin: false, manager: false } },
  })),
}));

const makeState = (overrides = {}) => ({
  auth: {
    isLoading: false,
    user: {
      name: "Ada",
      language: "en",
      icon_url: null,
      current_permission: {
        manage_company_name: true,
        manage_company_logo: true,
      },
    },
  },
  sign: { isLoading: false, stagesUpdate: [], viewable_attachments: [] },
  create: {
    stages: [],
    isOrder: false,
    isEnvelope: false,
    fileFocus: { fileId: "file-1" },
    assignes: [],
    assigneesWarnings: {},
    ...overrides.create,
  },
  admin: {
    isLoading: false,
    organization: {
      name: "Acme",
      icon_url: null,
      group_members: [
        { name: "Admin", email: "admin@example.com", roles: ["admin"] },
      ],
    },
  },
  settings: { isLoading: false },
  ...overrides,
});

mockReduxBeforeAll();

describe("account, identity, fields and organization modals", () => {
  it("should edit account language and open the confirmation flow", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(<AccountEdit onModalClose={jest.fn()} />);
    await user.click(screen.getByText("language"));
    await user.click(screen.getByText("btn_save"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "close_modal" }),
    );
  });

  it("should render auth identity targets and navigate back", async () => {
    const dispatch = mockRedux(
      makeState({
        create: {
          assignes: [
            {
              key: 1,
              uid: "u1",
              name: "Signer",
              email: "signer@example.com",
              verify: [],
            },
          ],
          assigneesWarnings: {},
        },
      }),
    );
    const { screen, user } = setup(
      <AuthIdentity data={{ isInfoUpdate: false }} />,
    );
    expect(screen.getByText("Signer (signer@example.com)")).toBeInTheDocument();
    await user.click(screen.getByTestId("icon"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "open_modal" }),
    );
  });

  it("should update a field property and save stages", async () => {
    const dispatch = mockRedux(makeState());
    const fieldObj = {
      id: "field-1",
      type: "signature",
      assigne: { uid: "u1", email: "signer@example.com" },
      options: { font_size: 12, force: false, photo: false },
    };
    const { screen, user } = setup(
      <FieldProperty onModalClose={jest.fn()} data={{ fieldObj }} />,
    );
    await user.click(screen.getAllByRole("checkbox")[0]);
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "setStages" }),
    );
  });

  it("should download a reviewed attachment", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <AttachmentViewer
        onModalClose={jest.fn()}
        isMobile={false}
        data={{
          viewable_attachments: [
            {
              attachment_id: "a1",
              file_id: "f1",
              file_name: "doc.pdf",
              signer_name: "Ada",
            },
          ],
          reviewedAttachments: [
            { attachment_id: "a1", isLastTimeChanged: true },
          ],
          isEnvelope: false,
          fileFocus: { fileId: "file-1" },
          fileList: [],
        }}
      />,
    );
    await user.click(screen.getByText("btn_download", { exact: false }));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "DOWNLOAD_ATTACHMENT" }),
    );
  });

  it("should update the organization name and logo", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <OrganizationModifyAdmin onModalClose={jest.fn()} />,
    );
    const nameInput = screen.getByDisplayValue("Acme");
    await user.clear(nameInput);
    await user.type(nameInput, "New Acme");
    await user.click(screen.getByText("dropzone"));
    await user.click(screen.getByText("btn_save"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "put_organization" }),
    );
  });

  it("should load signing-group sharing fields and submit permissions", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <SigningGroupShare
        onModalClose={jest.fn()}
        data={{ combination_id: "group-1" }}
      />,
    );
    await screen.findAllByText("modal_signing_group_share_title");
    await user.click(screen.getByRole("checkbox"));
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "POST_SHARE_SIGNING_GROUP" }),
    );
  });
});
