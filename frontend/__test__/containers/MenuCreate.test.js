import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../helpers/redux";
import { mockRouterBeforeAll, mockRouter } from "../helpers/router";
import MenuCreateContainer from "../../containers/MenuCreate";
import { MODAL_TYPE } from "../../constants/constants";

jest.mock("react-redux");
jest.mock("next/router");
jest.mock(
  "../../components/MenuCreate",
  () =>
    function MenuCreateStub(props) {
      return (
        <div data-testid="menu-create">
          <button onClick={props.onNext}>next</button>
          <button onClick={props.onCancel}>cancel-menu</button>
        </div>
      );
    },
);

describe("containers MenuCreate", () => {
  mockReduxBeforeAll();
  mockRouterBeforeAll();

  beforeEach(() => {
    mockRouter({ pathname: "/create-task/settings", push: jest.fn() });
  });

  const createDispatch = (overrides = {}) =>
    mockRedux({
      create: {
        isLoading: false,
        envelopeName: "env",
        fileName: "file.pdf",
        files: [{ fileId: "f-1" }],
        fileList: [{ fileId: "f-1" }],
        fileFocus: { fileId: "f-1" },
        assignes: [
          {
            uid: "u1",
            email: "a@x.com",
            action: "sign",
            signer_type: "signer",
          },
        ],
        assigneesWarnings: [],
        isBulk: false,
        isOrder: false,
        ...overrides,
      },
    });

  it("should dispatch checkSettings on next click for settings-c-n-i page.", async () => {
    const dispatchMock = createDispatch();

    const { screen, user } = setup(
      <MenuCreateContainer page="settings-c-n-i" />,
    );

    await user.click(screen.getByText("next"));

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "checkSettings",
      data: {
        files: [{ fileId: "f-1" }],
        assignes: [
          {
            uid: "u1",
            email: "a@x.com",
            action: "sign",
            signer_type: "signer",
          },
        ],
        assigneesWarnings: [],
        nextPage: "/create-task/assign-fields",
      },
    });
  });

  it("should dispatch postBulk on next click when isBulk enabled.", async () => {
    const dispatchMock = createDispatch({ isBulk: true });

    const { screen, user } = setup(
      <MenuCreateContainer page="settings-c-n-i" />,
    );

    await user.click(screen.getByText("next"));

    expect(dispatchMock).toHaveBeenCalledWith({ type: "POST_BULK" });
  });

  it("should open createConfirm modal on next click for details page.", async () => {
    const dispatchMock = createDispatch();

    const { screen, user } = setup(
      <MenuCreateContainer page="details-c-n-i" />,
    );

    await user.click(screen.getByText("next"));

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "open_modal",
      payload: { modalType: MODAL_TYPE.createConfirm, modalData: false },
    });
  });

  it("should open createLeaveConfirm modal on cancel click.", async () => {
    const dispatchMock = createDispatch();

    const { screen, user } = setup(
      <MenuCreateContainer page="details-c-n-i" />,
    );

    await user.click(screen.getByText("cancel-menu"));

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "open_modal",
      payload: {
        modalType: MODAL_TYPE.createLeaveConfirm,
        modalData: { backRoute: "/tasks", isTemplate: false },
      },
    });
  });
});
