import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import ManageSigners from "../../../../components/Modal/Types/ManageSigners";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  i18n: { language: "en" },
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
  "../../../../containers/ContentAssignes",
  () =>
    function ContentAssignes() {
      return <div data-testid="content-assignes" />;
    },
);

const makeState = (createOverrides = {}) => ({
  create: {
    isTemplate: false,
    isEnvelope: false,
    isPublicForm: false,
    assignes: [],
    assigneesWarnings: {},
    ...createOverrides,
  },
});

mockReduxBeforeAll();

describe("ManageSigners modal type", () => {
  it("should close the modal when every assignee is valid", async () => {
    mockRedux(
      makeState({
        assignes: [{ name: "Jay", email: "jay@example.com" }],
      }),
    );
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <ManageSigners onModalClose={onModalClose} />,
    );

    await user.click(screen.getByText("btn_close"));

    expect(onModalClose).toHaveBeenCalled();
  });

  it("should toast the invalid-assignee warning instead of closing when an assignee is incomplete", async () => {
    const dispatch = mockRedux(
      makeState({
        assignes: [{ name: "", email: "" }],
      }),
    );
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <ManageSigners onModalClose={onModalClose} />,
    );

    await user.click(screen.getByText("btn_close"));

    expect(dispatch).toHaveBeenCalled();
    expect(onModalClose).not.toHaveBeenCalled();
  });

  it("should toast the verify warning when assignees are valid but a verify warning exists", async () => {
    const dispatch = mockRedux(
      makeState({
        assignes: [{ name: "Jay", email: "jay@example.com" }],
        assigneesWarnings: { "assignee-1": true },
      }),
    );
    const onModalClose = jest.fn();
    const { screen, user } = setup(
      <ManageSigners onModalClose={onModalClose} />,
    );

    await user.click(screen.getByText("btn_close"));

    expect(dispatch).toHaveBeenCalled();
    expect(onModalClose).not.toHaveBeenCalled();
  });
});
