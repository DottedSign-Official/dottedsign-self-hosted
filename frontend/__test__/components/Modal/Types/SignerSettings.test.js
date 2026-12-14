import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import SignerSettings from "../../../../components/Modal/Types/SignerSettings";
import { MODAL_TYPE } from "../../../../constants/constants";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));
jest.mock(
  "../../../../components/Icon",
  () =>
    function Icon({ type }) {
      return <span data-testid={`icon-${type}`} />;
    },
);
jest.mock(
  "../../../../components/Modal/Types/SignerSettings/verify",
  () =>
    function Verify() {
      return <div data-testid="verify-section" />;
    },
);
jest.mock(
  "../../../../components/Modal/Types/SignerSettings/review",
  () =>
    function Review() {
      return <div data-testid="review-section" />;
    },
);

describe("Modal Types SignerSettings", () => {
  mockReduxBeforeAll();

  const signer = {
    uid: "signer-1",
    name: "Signer One",
    email: "signer@example.com",
    action: "sign",
    verify: [],
    stage_setting: {},
  };

  const mockState = (overrides = {}) => ({
    auth: { user: { email: "user@example.com" } },
    modalCache: {
      isSignerSettingsReadOnly: false,
      signerSettingsPosition: null,
      signerSettingsUid: "signer-1",
      signerSettingsWarningSystemCA: null,
      signerSettingsSigners: [signer],
    },
    create: {
      isLoading: false,
      isTemplate: false,
      isOrder: false,
      isEnvelope: false,
      isImportedTemplateReadOnly: false,
      isPublicForm: false,
    },
    ...overrides,
  });

  it("should return null when target signer is not found.", () => {
    mockRedux(
      mockState({
        modalCache: {
          isSignerSettingsReadOnly: false,
          signerSettingsUid: "missing-uid",
          signerSettingsSigners: [],
        },
      }),
    );

    const { container } = setup(<SignerSettings onModalClose={jest.fn()} />);
    expect(container.firstChild).toBeNull();
  });

  it("should render verify and review sections with cancel and confirm buttons.", () => {
    mockRedux(mockState());

    const { screen } = setup(<SignerSettings onModalClose={jest.fn()} />);

    expect(screen.getByTestId("verify-section")).toBeInTheDocument();
    expect(screen.getByTestId("review-section")).toBeInTheDocument();
    expect(screen.getByText("btn_cancel")).toBeInTheDocument();
    expect(screen.getByText("btn_confirm")).toBeInTheDocument();
  });

  it("should clear signer settings params and close modal on cancel click.", async () => {
    const dispatchMock = mockRedux(mockState());
    const onModalCloseMock = jest.fn();

    const { screen, user } = setup(
      <SignerSettings onModalClose={onModalCloseMock} />,
    );

    await user.click(screen.getByText("btn_cancel"));

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "CLEAR_SIGNER_SETTINGS_PARAMS",
    });
    expect(onModalCloseMock).toHaveBeenCalled();
  });

  it("should open manageSigners modal on cancel click when position is assignFields.", async () => {
    const dispatchMock = mockRedux(
      mockState({
        modalCache: {
          isSignerSettingsReadOnly: false,
          signerSettingsPosition: "assignFields",
          signerSettingsUid: "signer-1",
          signerSettingsSigners: [signer],
        },
      }),
    );
    const onModalCloseMock = jest.fn();

    const { screen, user } = setup(
      <SignerSettings onModalClose={onModalCloseMock} />,
    );

    await user.click(screen.getByText("btn_cancel"));

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "open_modal",
      payload: { modalType: MODAL_TYPE.manageSigners },
    });
    expect(onModalCloseMock).not.toHaveBeenCalled();
  });

  it("should dispatch updated assignes on confirm click when reviewers are valid.", async () => {
    const dispatchMock = mockRedux(mockState());

    const { screen, user } = setup(<SignerSettings onModalClose={jest.fn()} />);

    await user.click(screen.getByText("btn_confirm"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "setAssignes",
        data: expect.objectContaining({
          assignes: expect.arrayContaining([
            expect.objectContaining({ uid: "signer-1" }),
          ]),
        }),
      }),
    );
  });
});
