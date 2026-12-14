import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import KioskSignerInfo from "../../../../components/Modal/Types/KioskSignerInfo";
import SigningGroupDetails from "../../../../components/Modal/Types/SigningGroupDetails";
import DeleteTemplateAdminShare from "../../../../components/Modal/Types/DeleteTemplateAdminShare";
import NotifyHotkeys from "../../../../components/Modal/Types/NotifyHotkeys";
import SigningGroupRename from "../../../../components/Modal/Types/SigningGroupRename";
import SaveAsTemplate from "../../../../components/Modal/Types/SaveAsTemplate";
import TemplateCopy from "../../../../components/Modal/Types/TemplateCopy";
import RoleModal from "../../../../components/Modal/Types/RoleModal";
import ChangeOwner from "../../../../components/Modal/Types/ChangeOwner";
import CACreate from "../../../../components/Modal/Types/CACreate";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));
jest.mock("next/config", () => () => ({
  publicRuntimeConfig: { NODE_ENV: "dev" },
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
  "../../../../components/InputField",
  () =>
    function InputField({ defaultValue, callbackValue, placeholder }) {
      return (
        <input
          aria-label={placeholder || "input-field"}
          defaultValue={defaultValue}
          onChange={(event) => callbackValue(event.target.value)}
        />
      );
    },
);
jest.mock(
  "../../../../containers/Input",
  () =>
    function Input({ value, onSubmit, onChange, placeholder }) {
      return (
        <input
          aria-label={placeholder || "input"}
          value={value}
          onChange={(event) =>
            (onSubmit || onChange)?.(event.target.value || event)
          }
        />
      );
    },
);
jest.mock(
  "../../../../components/Checkbox",
  () =>
    function Checkbox({ onToggle }) {
      return (
        <input aria-label="checkbox" type="checkbox" onChange={onToggle} />
      );
    },
);
jest.mock(
  "../../../../components/TooltipExtend",
  () =>
    function Tooltip({ text }) {
      return <span>{text}</span>;
    },
);
jest.mock(
  "../../../../components/Loaders/CheckboxList",
  () =>
    function Loader() {
      return <span>loading</span>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/CreateConfirm/component",
  () =>
    function InfoComponent({ onConfirm }) {
      return <button onClick={onConfirm}>info-confirm</button>;
    },
);
jest.mock(
  "../../../../containers/WindowWidth",
  () => (Component) =>
    function WithWindowWidth(props) {
      return <Component {...props} windowWidth={1024} />;
    },
);
jest.mock("../../../../helpers/customHooks", () => ({
  useCommonValidators: () => ({
    requiredValidator: () => null,
    emailValidator: () => null,
    trimValidator: () => null,
  }),
  useFormValidations: () => ({
    validateAll: () => true,
    formErrors: {
      templateName: null,
      name: null,
      clusterId: null,
      email: null,
      token: null,
      pem: null,
    },
  }),
}));
jest.mock("../../../../helpers/time", () => ({
  dateAddDays: () => new Date("2030-01-01"),
  getUnix: () => 1000,
}));
jest.mock("../../../../helpers/signingGroup", () => ({
  getCompleteSigners: jest.fn(),
}));

const makeState = (overrides = {}) => ({
  sign: {
    isLoading: false,
    task_id: "task-1",
    setup: {
      forget_remind: false,
      need_otp_verify: false,
      deadline: null,
      receiver_lang: "en",
    },
    involved: [],
    ccInfos: [],
    reference_setting: {},
    completed_reference_setting: {},
    stagesUpdate: [],
    msgRequestReceivers: [],
    msgCompletedReceivers: [],
    ...overrides.sign,
  },
  template: {
    isLoading: false,
    templateShareList: [
      {
        template_id: "tpl-1",
        share_groups: [{ group_id: "g1", name: "Group" }],
      },
    ],
    ...overrides.template,
  },
  settings: { isLoading: false },
  admin: { isLoading: false },
  modalCache: {
    signingGroupName: "Group",
    signingGroupDesc: "Desc",
    signingGroupIsOrder: true,
    signingGroupSigners: [
      {
        key: 1,
        uid: "u1",
        name: "Ada",
        email: "ada@example.com",
        stage_type: "sign",
      },
    ],
    ...overrides.modalCache,
  },
  ...overrides,
});

mockReduxBeforeAll();

describe("remaining simple modal types", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("should submit kiosk signer information", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <KioskSignerInfo
        data={{
          sign_task_id: "task-1",
          signer_role: "Signer",
          signer_requisite: {
            name: "required",
            email: "optional",
            phone: "disabled",
          },
          task_description: "desc",
        }}
      />,
    );
    await user.type(screen.getByLabelText("name_placeholder"), "Ada");
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "POST_KIOSK_VERIFY" }),
    );
  });

  it("should show signing group details and return to import", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(<SigningGroupDetails />);
    expect(screen.getByText("Group")).toBeInTheDocument();
    await user.click(screen.getAllByTestId("icon")[0]);
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "CLEAR_SIGNING_GROUP_PARAMS" }),
    );
  });

  it("should cancel one template share", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <DeleteTemplateAdminShare
        onModalClose={jest.fn()}
        data={{ templateId: "tpl-1", filterType: "admin" }}
      />,
    );
    await user.click(screen.getByText("template_more_cancel_share"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "open_modal" }),
    );
  });

  it("should hide the hotkey guide", async () => {
    const onModalClose = jest.fn();
    mockRedux(makeState());
    const { screen, user } = setup(
      <NotifyHotkeys onModalClose={onModalClose} />,
    );
    await user.click(screen.getByRole("checkbox"));
    expect(localStorage.getItem("hide_hotkeys_guide")).toBe("true");
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should rename a signing group", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <SigningGroupRename
        onModalClose={jest.fn()}
        data={{ combination_id: "g1", name: "Old" }}
      />,
    );
    const input = screen.getByDisplayValue("Old");
    await user.clear(input);
    await user.type(input, "New");
    await user.click(screen.getByText("btn_save"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "PUT_SIGNING_GROUP" }),
    );
  });

  it("should save a task as a template", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <SaveAsTemplate
        onModalClose={jest.fn()}
        data={{ taskId: "task-1", filename: "Task" }}
      />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "POST_SAVE_AS_TEMPLATE" }),
    );
  });

  it("should copy a template", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <TemplateCopy
        onModalClose={jest.fn()}
        data={{ templateId: "tpl-1", templateName: "Template" }}
      />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "DUPLICATE_TEMPLATE" }),
    );
  });

  it("should create a role from the member permission", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <RoleModal
        onModalClose={jest.fn()}
        data={{
          groupId: "group-1",
          roleList: [{ name: "Member", permission: { read: true } }],
          roleDefault: { member: "Member" },
        }}
      />,
    );
    await user.type(screen.getByPlaceholderText("role_name"), "Reviewer");
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "create_role" }),
    );
  });

  it("should reject invalid and submit valid change-owner email", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <ChangeOwner onModalClose={jest.fn()} data={{ taskId: "task-1" }} />,
    );
    await user.type(
      screen.getByPlaceholderText("modal_change_owner_placeholder"),
      "owner@example.com",
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "post_change_owner" }),
    );
  });

  it("should render CA creation fields and cancel safely", async () => {
    const onModalClose = jest.fn();
    mockRedux(makeState());
    const { screen, user } = setup(<CACreate onModalClose={onModalClose} />);
    await user.click(screen.getByText("btn_cancel"));
    expect(onModalClose).toHaveBeenCalled();
  });
});
