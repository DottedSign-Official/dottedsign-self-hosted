import "@testing-library/jest-dom";
import * as React from "react";
import { setup } from "../helpers/setup";
import BtnTask from "../../containers/BtnTask";
import { mockReduxBeforeAll, mockRedux } from "../helpers/redux";

jest.mock("react-redux");
jest.mock(
  "../../components/Icon",
  () =>
    ({ type }) =>
      type,
);

const renderMenu = async (licenseData) => {
  mockRedux({ license: { data: licenseData } });
  const { user, screen } = setup(<BtnTask />);
  await user.click(screen.getByText("plus"));
  return screen;
};

describe("BtnTask", () => {
  mockReduxBeforeAll();

  test("should render envelope entry when envelope license is enabled.", async () => {
    const screen = await renderMenu({ envelope: { enabled: true } });
    expect(screen.getByText("menu_envelope_sign_title")).toBeInTheDocument();
  });

  test("should hide envelope entry when envelope license is disabled.", async () => {
    const screen = await renderMenu({ envelope: { enabled: false } });
    expect(
      screen.queryByText("menu_envelope_sign_title"),
    ).not.toBeInTheDocument();
  });
});
