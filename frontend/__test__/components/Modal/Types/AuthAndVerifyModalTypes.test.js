import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { fireEvent } from "@testing-library/react";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import AuthMethod from "../../../../components/Modal/Types/AuthMethod";
import ChtVerify from "../../../../components/Modal/Types/ChtVerify";
import OtpVerify from "../../../../components/Modal/Types/OtpVerify";
import PublicFormSignerInfo from "../../../../components/Modal/Types/PublicFormSignerInfo";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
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
  "../../../../components/AuthMethod",
  () =>
    function AuthMethodField({ onUpdate }) {
      return <button onClick={() => onUpdate([])}>auth-method</button>;
    },
);
jest.mock(
  "../../../../components/AuthTiming",
  () =>
    function AuthTiming() {
      return <div>auth-timing</div>;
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
  "../../../../components/VerificationCodeInput",
  () =>
    function VerificationCodeInput({ onChange }) {
      return (
        <input
          aria-label="otp"
          onChange={(event) => onChange(event.target.value)}
        />
      );
    },
);
jest.mock(
  "../../../../components/Modal/Types/OtpVerify/Resend",
  () =>
    function Resend({ onResend }) {
      return <button onClick={onResend}>resend</button>;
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
    function Input({ value, onSubmit, onFocus, placeholder }) {
      return (
        <input
          aria-label={placeholder || "input"}
          value={value}
          onChange={(event) => onSubmit?.(event.target.value)}
          onFocus={() => onFocus?.(true)}
        />
      );
    },
);
jest.mock("../../../../helpers/customHooks", () => ({
  usePageVisibility: () => true,
}));

const makeState = (overrides = {}) => ({
  auth: { user: { email: "owner@example.com" } },
  create: { is_encrypted: false },
  modalCache: {
    signerSettingsSigners: [
      {
        uid: "signer-1",
        email: "signer@example.com",
        verify: [],
        stage_setting: {},
      },
    ],
  },
  sign: {
    isLoading: false,
    isOtpFail: false,
    code: "code-1",
    stage_id: "stage-1",
    task_id: "task-1",
    owner: "owner@example.com",
  },
  socket: {
    chtApplied: false,
    chtVerified: false,
    chtFal: false,
    isSocketConnected: true,
  },
  publicForm: { form_token: "token-1", isLoading: false },
  ...overrides,
});

mockReduxBeforeAll();

describe("authentication and verification modal types", () => {
  it("should render auth methods and update the focused signer", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <AuthMethod data={{ uid: "signer-1", email: "signer@example.com" }} />,
    );

    expect(
      screen.getAllByText("identity_verify_methods").length,
    ).toBeGreaterThan(0);
    await user.click(screen.getByText("auth-method"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "SET_SIGNER_SETTINGS_PARAMS" }),
    );
  });

  it("should render null when the auth method target is missing", () => {
    mockRedux(makeState());
    const { container } = setup(<AuthMethod data={{ uid: "missing" }} />);
    expect(container.firstChild).toBeNull();
  });

  it("should render the failed CHT state and close it", async () => {
    mockRedux(makeState({ socket: { chtFal: true, isSocketConnected: true } }));
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <ChtVerify
        onModalClose={onModalClose}
        onModalSubmit={jest.fn()}
        data={{
          receiver: [{ verify_type: "cht", uuid: "uuid-1" }],
          backup: {},
        }}
      />,
    );

    expect(screen.getByAltText("failed-img")).toBeInTheDocument();
    await user.click(screen.getByTestId("icon"));
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should render the CHT apply state and open the application link", async () => {
    mockRedux(
      makeState({
        socket: {
          chtApplied: false,
          chtVerified: true,
          chtFal: false,
          isSocketConnected: true,
        },
      }),
    );
    const onModalClose = jest.fn();
    const openSpy = jest.spyOn(window, "open").mockImplementation(() => {});
    const { screen, user } = setup(
      <ChtVerify
        onModalClose={onModalClose}
        onModalSubmit={jest.fn()}
        data={{
          receiver: [
            {
              verify_type: "cht",
              uuid: "uuid-1",
              state: "waiting_for_apply",
              apply_url: "https://apply",
            },
          ],
          backup: {},
        }}
      />,
    );

    await user.click(screen.getByText("btn_apply"));
    expect(openSpy).toHaveBeenCalledWith("https://apply", "_blank");
    openSpy.mockRestore();
  });

  it("should submit a valid OTP through onModalSubmit", async () => {
    const onModalSubmit = jest.fn();
    mockRedux(makeState());
    const { screen, user } = setup(
      <OtpVerify
        onModalSubmit={onModalSubmit}
        data={{
          receiver: [
            {
              verify_type: "email",
              verify_source: "user@example.com",
              uuid: "uuid-1",
            },
          ],
        }}
      />,
    );

    await user.type(screen.getByLabelText("otp"), "123456");
    await user.click(screen.getByText("btn_confirm"));
    expect(onModalSubmit).toHaveBeenCalledWith({
      verify_info: { uuid: "uuid-1", verify_data: "123456" },
    });
  });

  it("should resend an OTP with the current signer", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <OtpVerify
        onModalSubmit={jest.fn()}
        data={{
          receiver: [
            { verify_type: "sms", verify_source: "0912345678", uuid: "uuid-1" },
          ],
        }}
      />,
    );

    await user.click(screen.getByText("resend"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "post_otp_resend" }),
    );
  });

  it("should submit public-form signer information", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <PublicFormSignerInfo
        data={{
          form_uuid: "form-1",
          form_token: "token-1",
          requisite: { name: "required", email: "required" },
          role: "Signer",
          title: "Signer information",
        }}
      />,
    );

    fireEvent.change(screen.getByLabelText("name_placeholder"), {
      target: { value: "Ada" },
    });
    fireEvent.change(screen.getByLabelText("email_placeholder"), {
      target: { value: "ada@example.com" },
    });
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "READ_PUBLIC_FORM" }),
    );
  });
});
