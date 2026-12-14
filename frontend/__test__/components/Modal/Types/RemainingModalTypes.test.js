import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { fireEvent } from "@testing-library/react";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import FieldPropertyDefault from "../../../../components/Modal/Types/FieldProperty/Default";
import FieldPropertyDefaultOption from "../../../../components/Modal/Types/FieldProperty/Properties/Default";
import Message from "../../../../components/Modal/Types/CreateConfirm/Msg";
import Reference from "../../../../components/Modal/Types/CreateConfirm/Msg/Reference";
import AuthVerify from "../../../../components/Modal/Types/AuthIdentity/verify";
import CreateConfirmTemplate from "../../../../components/Modal/Types/CreateConfirmTemplate";
import ChangeSigner from "../../../../components/Modal/Types/ChangeSigner";
import TaskInfoUpdate from "../../../../components/Modal/Types/TaskInfoUpdate";
import SigningGroupOverwrite from "../../../../components/Modal/Types/SigningGroupOverwrite";
import Resend from "../../../../components/Modal/Types/OtpVerify/Resend";
import SignerVerify from "../../../../components/Modal/Types/SignerSettings/verify";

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
  "../../../../components/AuthMethod",
  () =>
    function AuthMethod({ onUpdate }) {
      return <button onClick={() => onUpdate([])}>auth-method</button>;
    },
);
jest.mock(
  "../../../../components/AuthTiming",
  () =>
    function AuthTiming({ onUpdate }) {
      return <button onClick={() => onUpdate("read")}>auth-timing</button>;
    },
);
jest.mock(
  "../../../../containers/Tooltip",
  () =>
    function Tooltip() {
      return <span>tooltip</span>;
    },
);
jest.mock(
  "../../../../containers/Input",
  () =>
    function Input({ value, onSubmit, placeholder }) {
      return (
        <input
          aria-label={placeholder || "input"}
          value={value || ""}
          onChange={(event) => onSubmit?.(event.target.value)}
        />
      );
    },
);
jest.mock(
  "../../../../containers/Select",
  () =>
    function Select({ items, onSelectEvent }) {
      return <button onClick={() => onSelectEvent(items[0])}>select</button>;
    },
);
jest.mock(
  "../../../../containers/Dropzone",
  () =>
    function Dropzone({ setFiles }) {
      return (
        <button
          onClick={() =>
            setFiles([{ fileId: "file-1", file: { name: "ref.pdf" } }])
          }
        >
          dropzone
        </button>
      );
    },
);
jest.mock(
  "../../../../components/ListReference",
  () =>
    function ListReference() {
      return <span>references</span>;
    },
);
jest.mock(
  "../../../../containers/SelectMulti",
  () =>
    function SelectMulti({ onUpdate }) {
      return (
        <button onClick={() => onUpdate("add", { uid: "u1" })}>receiver</button>
      );
    },
);
jest.mock(
  "../../../../components/DateFormatDropdowns",
  () =>
    function DateFormatDropdowns() {
      return <span>date-dropdown</span>;
    },
);
jest.mock(
  "../../../../components/FormatDate",
  () =>
    function FormatDate() {
      return <span>format-date</span>;
    },
);
jest.mock(
  "../../../../components/FormatSystemTime",
  () =>
    function FormatSystemTime() {
      return <span>format-time</span>;
    },
);
jest.mock(
  "../../../../containers/FieldId",
  () =>
    function FieldId() {
      return <span>field-id</span>;
    },
);
jest.mock(
  "../../../../containers/PanelSign",
  () =>
    function PanelSign() {
      return <span>panel-sign</span>;
    },
);
jest.mock(
  "../../../../components/Textarea",
  () =>
    function Textarea({ onSubmit }) {
      return (
        <textarea
          aria-label="textarea"
          onChange={(event) => onSubmit?.(event.target.value)}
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
  "../../../../containers/SelectLabels",
  () =>
    function SelectLabels() {
      return <span>labels</span>;
    },
);
jest.mock("../../../../containers/License", () => ({
  LicenseWrapper: ({ children }) => <>{children}</>,
}));
jest.mock(
  "../../../../containers/CollapseContent",
  () =>
    function CollapseContent({ children }) {
      return <>{children}</>;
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
  "../../../../components/Modal/Types/ChangeSigner/List",
  () =>
    function List({ onTargetConfirm, stages }) {
      return <button onClick={() => onTargetConfirm(stages[0])}>target</button>;
    },
);
jest.mock(
  "../../../../components/Assigne",
  () =>
    function Assigne({ onModify }) {
      return (
        <button
          onClick={() => onModify({ name: "New", email: "new@example.com" })}
        >
          assignee
        </button>
      );
    },
);
jest.mock(
  "../../../../containers/InputPhone",
  () =>
    function Phone({ onChange }) {
      return (
        <input
          aria-label="phone"
          onChange={(event) => onChange(event.target.value)}
        />
      );
    },
);
jest.mock("../../../../helpers/customHooks", () => ({ useInterval: () => {} }));
jest.mock("../../../../helpers/license", () => ({
  useLicenseHook: () => true,
}));
jest.mock("../../../../helpers/signingGroup", () => ({
  getImportUidTransfer: () => [{ uid: "u1" }],
}));
jest.mock("../../../../helpers/time", () => ({
  dateAddDays: () => new Date(),
  getUnix: () => 123,
}));
jest.mock("react-dates", () => ({
  SingleDatePicker: () => <div>date-picker</div>,
}));
jest.mock("react-dates/initialize", () => ({}));
jest.mock("react-dates/lib/css/_datepicker.css", () => ({}));

const makeState = (overrides = {}) => ({
  auth: { user: { email: "owner@example.com" } },
  create: {
    user: { email: "owner@example.com" },
    isTemplateEdit: false,
    assignes: [
      {
        key: 1,
        role: "Signer",
        uid: "u1",
        name: "Ada",
        email: "ada@example.com",
      },
    ],
    templateCode: "",
    stages: [{ id: "stage-1" }],
    labels: [],
    is_encrypted: false,
    completion_password: "",
    ...overrides.create,
  },
  sign: {
    isLoading: false,
    setup: {
      forget_remind: false,
      need_otp_verify: false,
      deadline: null,
      receiver_lang: "en",
    },
    involved: [],
    ccInfos: [],
    reference_setting: [],
    completed_reference_setting: [],
    stagesUpdate: [
      { email: "old@example.com", stageId: "stage-1", verify_methods: [] },
    ],
    msgRequestReceivers: [],
    msgCompletedReceivers: [],
    task_id: "task-1",
    ...overrides.sign,
  },
  modalCache: { ...overrides.modalCache },
  ...overrides,
});

mockReduxBeforeAll();

describe("remaining modal type branches", () => {
  it("should edit a text default", async () => {
    const onUpdate = jest.fn();
    const { screen } = setup(
      <FieldPropertyDefault
        obj={{ type: "textfield" }}
        option={{ default: "old", is_multi_line: false }}
        onUpdate={onUpdate}
      />,
    );
    const input = screen.getByDisplayValue("old");
    fireEvent.change(input, { target: { value: "new" } });
    expect(onUpdate).toHaveBeenCalledWith("new");
  });

  it("should toggle a checkbox default", async () => {
    const onUpdate = jest.fn();
    const { screen, user } = setup(
      <FieldPropertyDefault
        obj={{ type: "checkbox" }}
        option={{ default: false }}
        onUpdate={onUpdate}
      />,
    );
    await user.click(screen.getByText("select"));
    expect(onUpdate).toHaveBeenCalled();
  });

  it("should normalize field-property defaults", async () => {
    const setMyOption = jest.fn();
    setup(
      <FieldPropertyDefaultOption
        t={(key) => key}
        myObj={{ type: "checkbox" }}
        myOption={{ force: true, default: true }}
        setMyOption={setMyOption}
      />,
    );
    expect(setMyOption).not.toHaveBeenCalled();
  });

  it("should update message receivers and references", async () => {
    const onSettingChange = jest.fn();
    const { screen, user } = setup(
      <Message
        assignes={makeState().create.assignes}
        message="hello"
        completedMessage="done"
        references={[]}
        completedReferences={[]}
        onSettingChange={onSettingChange}
        msgRequestReceivers={[]}
        msgCompletedReceivers={[]}
      />,
    );
    await user.click(screen.getByText("receiver"));
    await user.click(screen.getByText("dropzone"));
    const messageInput = screen.getByPlaceholderText("msg_placeholder");
    await user.clear(messageInput);
    await user.type(messageInput, "changed");
    expect(onSettingChange).toHaveBeenCalled();
  });

  it("should render a reference file list", async () => {
    const onChanged = jest.fn();
    const { screen } = setup(
      <Reference
        references={[{ fileId: "a", file: { name: "a.pdf" } }]}
        onChanged={onChanged}
      />,
    );
    expect(screen.getByText("a.pdf")).toBeInTheDocument();
  });

  it("should collapse auth verification and update methods", async () => {
    const setAssignee = jest.fn();
    const { screen, user } = setup(
      <AuthVerify
        setAssignee={setAssignee}
        myObj={{
          uid: "u1",
          email: "a@b.com",
          verify: [{ verify_type: "email", occassion: "sign" }],
          stage_setting: {},
        }}
        isInfoUpdate={false}
        isCollapse={false}
        onCollapseToggle={jest.fn()}
      />,
    );
    await user.click(screen.getByText("auth-method"));
    await user.click(screen.getByText("auth-timing"));
    expect(setAssignee).toHaveBeenCalled();
  });

  it("should submit template settings", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <CreateConfirmTemplate onModalClose={jest.fn()} />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "POST_TEMPLATE" }),
    );
  });

  it("should change signer after choosing a target and assignee", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <ChangeSigner
        data={{
          stages: [
            {
              email: "old@example.com",
              taskId: "task-1",
              stageId: "stage-1",
              verify_methods: [],
            },
          ],
          receiver_lang: "en",
        }}
        onModalClose={jest.fn()}
      />,
    );
    await user.click(screen.getByText("target"));
    await user.click(screen.getByText("assignee"));
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "post_change_signer" }),
    );
  });

  it("should modify task information", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <TaskInfoUpdate data={{}} onModalClose={jest.fn()} />,
    );
    await user.click(screen.getByText("info-confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "post_setup" }),
    );
  });

  it("should accept a signing-group overwrite", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <SigningGroupOverwrite
        onModalClose={onModalClose}
        data={{ isOrder: true, signers: [{ uid: "u1" }] }}
      />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "setIsOrder" }),
    );
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should render the resend countdown", () => {
    mockRedux(makeState());
    const { screen } = setup(<Resend onResend={jest.fn()} />);
    expect(screen.getByText("modal_otp_hint_wait")).toBeInTheDocument();
  });

  it("should open signer verification settings", async () => {
    const dispatch = mockRedux(makeState());
    const onBackup = jest.fn();
    const { screen, user } = setup(
      <SignerVerify
        warningSystemCA={false}
        onBackup={onBackup}
        myObj={{
          uid: "u1",
          email: "a@b.com",
          verify: [{ verify_type: "sms", occassion: "sign" }],
        }}
      />,
    );
    await user.click(screen.getByText("btn_edit"));
    expect(onBackup).toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "open_modal" }),
    );
  });
});
