import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import BackgroundRemovalConfirm from "../../../../components/Modal/Types/BackgroundRemovalConfirm";
import CheckerMsg from "../../../../components/Modal/Types/CheckerMsg";
import ChangePasswordConfirm from "../../../../components/Modal/Types/ChangePasswordConfirm";
import ChangeNameConfirm from "../../../../components/Modal/Types/ChangeNameConfirm";
import Confirm from "../../../../components/Modal/Types/Confirm";
import Consent from "../../../../components/Modal/Types/Consent";
import CreateLeaveConfirm from "../../../../components/Modal/Types/CreateLeaveConfirm";
import FileDelete from "../../../../components/Modal/Types/FileDelete";
import FileRename from "../../../../components/Modal/Types/FileRename";
import LangChange from "../../../../components/Modal/Types/LangChange";
import OpenLink from "../../../../components/Modal/Types/OpenLink";
import ReviewComplete from "../../../../components/Modal/Types/ReviewComplete";
import ReviewPassedConfirm from "../../../../components/Modal/Types/ReviewPassedConfirm";
import RolesMore from "../../../../components/Modal/Types/RolesMore";
import SignhereConfirm from "../../../../components/Modal/Types/SignhereConfirm";
import SigningGroupDelete from "../../../../components/Modal/Types/SigningGroupDelete";
import TaskResend from "../../../../components/Modal/Types/TaskResend";
import TextInput from "../../../../components/Modal/Types/TextInput";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  i18n: { language: "en" },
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
  "../../../../components/InputField",
  () =>
    function InputField({ defaultValue, callbackValue }) {
      return (
        <input
          aria-label="input-field"
          defaultValue={defaultValue}
          onChange={(event) => callbackValue(event.target.value)}
        />
      );
    },
);
jest.mock("../../../../helpers/customHooks", () => ({
  useCommonValidators: () => ({
    requiredValidator: () => null,
    trimValidator: () => null,
  }),
  useFormValidations: () => ({
    validateAll: () => true,
    formErrors: { text: null, label: null },
  }),
}));

const makeState = (overrides = {}) => ({
  auth: {
    isLoading: false,
    isLoadingUser: false,
    user: { email: "user@example.com" },
    isFake: false,
  },
  admin: { isLoading: false },
  sign: {
    isLoading: false,
    task_id: "task-1",
    stage_id: "stage-1",
    appliedSigns: [],
  },
  settings: { isLoading: false },
  ...overrides,
});

mockReduxBeforeAll();

describe("simple modal types", () => {
  it("should submit and cancel the background removal confirmation", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const onSubmit = jest.fn();
    const onCancel = jest.fn();
    const { screen, user } = setup(
      <BackgroundRemovalConfirm
        onModalClose={onModalClose}
        data={{ onSubmit, onCancel }}
      />,
    );

    await user.click(screen.getByText("btn_send"));
    await user.click(screen.getByText("btn_apply"));
    expect(onCancel).toHaveBeenCalledWith(dispatch);
    expect(onSubmit).toHaveBeenCalledWith(dispatch);
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should render checker message and close it", async () => {
    mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <CheckerMsg
        data={{ msg: "needs changes", isReviewing: false }}
        onModalClose={onModalClose}
      />,
    );

    expect(screen.getByDisplayValue("needs changes")).toBeInTheDocument();
    await user.click(screen.getByText("btn_close"));
    expect(onModalClose).toHaveBeenCalled();
  });

  it.each([
    [ChangePasswordConfirm, { onSave: jest.fn(), onRevert: jest.fn() }],
    [ChangeNameConfirm, { onSave: jest.fn(), onRevert: jest.fn() }],
  ])(
    "should render confirmation modal %p and invoke save",
    async (Component, data) => {
      mockRedux(makeState());
      const { screen, user } = setup(<Component data={data} />);
      await user.click(screen.getByText("btn_confirm"));
      expect(data.onSave).toHaveBeenCalled();
    },
  );

  it("should reject or confirm a generic confirmation", async () => {
    mockRedux(makeState());
    const handleReject = jest.fn();
    const handleConfirm = jest.fn();
    const onModalClose = jest.fn();
    const onModalSubmit = jest.fn();
    const { screen, user } = setup(
      <Confirm
        onModalClose={onModalClose}
        onModalSubmit={onModalSubmit}
        data={{
          title: "title",
          content: "content",
          handleReject,
          handleConfirm,
        }}
      />,
    );

    await user.click(screen.getByText("btn_cancel"));
    await user.click(screen.getByText("btn_delete"));
    expect(handleReject).toHaveBeenCalled();
    expect(handleConfirm).toHaveBeenCalled();
    expect(onModalClose).toHaveBeenCalled();
    expect(onModalSubmit).toHaveBeenCalled();
  });

  it("should dispatch consent only after checking the term", async () => {
    const dispatch = mockRedux(makeState());
    const confirmData = { type: "CONFIRM" };
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <Consent onModalClose={onModalClose} data={{ confirmData }} />,
    );

    const continueButton = screen.getByRole("button", { name: "btn_continue" });
    expect(continueButton).toBeDisabled();
    await user.click(screen.getByRole("checkbox"));
    await user.click(continueButton);
    expect(dispatch).toHaveBeenCalledWith(confirmData);
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should reset create state and route when leaving create", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <CreateLeaveConfirm onModalClose={onModalClose} />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith({
      type: "resetCreate",
      payload: undefined,
    });
    expect(onModalClose).toHaveBeenCalled();
  });

  it("should delete a file", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <FileDelete
        onModalClose={onModalClose}
        data={{ sign_task_id: "task-1" }}
      />,
    );
    await user.click(screen.getByText("btn_delete"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "delete_sign_task" }),
    );
  });

  it("should rename a file", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <FileRename
        onModalClose={onModalClose}
        data={{ taskId: "task-1", filename: "old.pdf" }}
      />,
    );
    await user.click(screen.getByText("btn_rename"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "change_file_name" }),
    );
  });

  it("should select a language", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(<LangChange onModalClose={onModalClose} />);
    await user.click(screen.getByText("English"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "PUT_USER_LANGUAGE" }),
    );
  });

  it("should open a link", async () => {
    mockRedux(makeState());
    const onModalClose = jest.fn();
    const openSpy = jest.spyOn(window, "open").mockImplementation(() => {});
    const { screen, user } = setup(
      <OpenLink
        onModalClose={onModalClose}
        data={{ link: "https://example.com" }}
      />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(openSpy).toHaveBeenCalledWith(
      "https://example.com/",
      "_blank",
      "noopener,noreferrer",
    );
    openSpy.mockRestore();
  });

  it("should complete review and invoke the review action", async () => {
    mockRedux(makeState());
    const onModalClose = jest.fn();
    const onConfirm = jest.fn();
    const { screen, user } = setup(
      <ReviewComplete
        onModalClose={onModalClose}
        data={{ isReview: true, onConfirm }}
      />,
    );
    await user.click(screen.getByText("btn_continue"));
    expect(onConfirm).toHaveBeenCalled();
  });

  it("should close or submit the review-passed modal", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <ReviewPassedConfirm onModalClose={onModalClose} />,
    );
    await user.click(screen.getByText("btn_close"));
    await user.click(screen.getByText("btn_confirm"));
    expect(onModalClose).toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "post_review_done" }),
    );
  });

  it("should invoke role actions and close the role menu", async () => {
    mockRedux(makeState());
    const calls = {
      onMoveToTop: jest.fn(),
      onMoveUp: jest.fn(),
      onMoveDown: jest.fn(),
      onDeleteRole: jest.fn(),
    };
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <RolesMore
        onModalClose={onModalClose}
        data={{ role_id: "role-1", roleName: "owner", ...calls }}
      />,
    );
    await user.click(screen.getByText("modal_move_to_top"));
    await user.click(screen.getByText("modal_move_up"));
    await user.click(screen.getByText("modal_move_down"));
    await user.click(screen.getByText("modal_delete_role"));
    expect(calls.onMoveToTop).toHaveBeenCalledWith("role-1");
    expect(calls.onMoveUp).toHaveBeenCalledWith("role-1");
    expect(calls.onMoveDown).toHaveBeenCalledWith("role-1");
    expect(calls.onDeleteRole).toHaveBeenCalledWith("role-1");
  });

  it("should dispatch the regular sign confirmation", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <SignhereConfirm onModalClose={jest.fn()} />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "put_sign_task" }),
    );
  });

  it("should delete a signing group", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <SigningGroupDelete
        onModalClose={onModalClose}
        data={{ combination_id: "group-1", isShared: false }}
      />,
    );
    await user.click(screen.getByText("btn_delete"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "DEL_SIGNING_GROUP" }),
    );
  });

  it("should resend a task", async () => {
    const dispatch = mockRedux(makeState());
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <TaskResend
        onModalClose={onModalClose}
        data={{ sign_task_id: "task-1" }}
      />,
    );
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "POST_DUPLLICATE_SIGN_TASK" }),
    );
  });

  it("should validate and submit text input", async () => {
    const onSubmit = jest.fn();
    mockRedux(makeState());
    const { screen, user } = setup(
      <TextInput
        onModalClose={jest.fn()}
        data={{
          text: "old",
          isLoading: false,
          title: { text: "title", namespace: "modal" },
          onSubmit,
        }}
      />,
    );
    await user.clear(screen.getByLabelText("input-field"));
    await user.type(screen.getByLabelText("input-field"), "new");
    await user.click(screen.getByText("btn_ok"));
    expect(onSubmit).toHaveBeenCalledWith("new");
  });
});
