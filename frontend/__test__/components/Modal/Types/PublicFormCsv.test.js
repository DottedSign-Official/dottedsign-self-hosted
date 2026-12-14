import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import PublicFormCsv from "../../../../components/Modal/Types/PublicFormCsv";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

describe("Modal Types PublicFormCsv", () => {
  mockReduxBeforeAll();

  const data = {
    form_id: "form-1",
    title: "My Form",
    zone: 8,
    searchKeys: ["name", "email", "name"],
  };

  const mockState = (overrides = {}) => ({
    publicForm: { isLoading: false },
    ...overrides,
  });

  it("should render the deduplicated search keys as selectable options.", async () => {
    mockRedux(mockState());

    const { screen, user } = setup(
      <PublicFormCsv onModalClose={jest.fn()} data={data} />,
    );

    await user.click(screen.getByText("modal_public_form_csv_search_key"));

    expect(screen.getByText("name")).toBeInTheDocument();
    expect(screen.getByText("email")).toBeInTheDocument();
  });

  it("should call onModalClose without dispatching when the close icon is clicked.", async () => {
    const dispatchMock = mockRedux(mockState());
    const onModalCloseMock = jest.fn();

    const { user, screen } = setup(
      <PublicFormCsv onModalClose={onModalCloseMock} data={data} />,
    );

    // NOTE: the SelectMulti chevron also renders as a role="img" "icon"

    const [closeIcon] = screen.getAllByRole("img", { name: "icon" });
    await user.click(closeIcon);

    expect(onModalCloseMock).toHaveBeenCalled();
    expect(dispatchMock).not.toHaveBeenCalled();
  });

  it("should dispatch getPublicFormCsv with the selected search keys and close the modal on confirm.", async () => {
    const dispatchMock = mockRedux(mockState());
    const onModalCloseMock = jest.fn();

    const { screen, user } = setup(
      <PublicFormCsv onModalClose={onModalCloseMock} data={data} />,
    );

    await user.click(screen.getByText("modal_public_form_csv_search_key"));
    await user.click(screen.getByText("name"));
    await user.click(screen.getByText("btn_confirm"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "GET_PUBLIC_FORM_CSV",
        data: expect.objectContaining({
          form_id: "form-1",
          title: "My Form",
          zone: 8,
          search_keys: ["name"],
        }),
      }),
    );
    expect(onModalCloseMock).toHaveBeenCalled();
  });

  it("should confirm with no search keys when none are selected.", async () => {
    const dispatchMock = mockRedux(mockState());

    const { screen, user } = setup(
      <PublicFormCsv onModalClose={jest.fn()} data={data} />,
    );

    await user.click(screen.getByText("btn_confirm"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "GET_PUBLIC_FORM_CSV",
        data: expect.objectContaining({ search_keys: [] }),
      }),
    );
  });

  it("should disable the cancel and confirm buttons while loading.", async () => {
    const dispatchMock = mockRedux(
      mockState({ publicForm: { isLoading: true } }),
    );
    const onModalCloseMock = jest.fn();

    const { screen, user } = setup(
      <PublicFormCsv onModalClose={onModalCloseMock} data={data} />,
    );

    await user.click(screen.getByText("btn_confirm"));
    await user.click(screen.getByText("btn_cancel"));

    expect(dispatchMock).not.toHaveBeenCalled();
    expect(onModalCloseMock).not.toHaveBeenCalled();
  });
});
