import "@testing-library/jest-dom";
import React from "react";
import { useRouter } from "next/router";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import Status from "../../../../components/PublicForms/Status";
import formStatus from "../../../../components/PublicForms/data";

jest.mock("next/router");
jest.mock("react-redux");
jest.mock("react-i18next");
jest.mock(
  "../../../../components/Icon",
  () =>
    function Icon({ type }) {
      return <span data-testid={`icon-${type}`} />;
    },
);

describe("PublicForms Status", () => {
  mockReduxBeforeAll();

  const baseItem = {
    id: "form-1",
    uuid: "uuid-1",
    form_name: "My Form",
    finish_num: 0,
    search_keys: [],
  };

  beforeEach(() => {
    useRouter.mockReturnValue({ push: jest.fn() });
  });

  it("should render nothing when item is not provided.", () => {
    mockRedux();
    const { container } = setup(
      <Status item={null} status={formStatus.unpublish} />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("should keep the menu collapsed until the more icon is clicked.", async () => {
    mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.unpublish} />,
    );

    expect(screen.queryByText("publish")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("icon-more"));

    expect(screen.getByText("publish")).toBeInTheDocument();
  });

  it("should show publish, edit_form, export_csv and delete_form for a default status without finished forms.", async () => {
    mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.unpublish} />,
    );

    await user.click(screen.getByTestId("icon-more"));

    expect(screen.getByText("publish")).toBeInTheDocument();
    expect(screen.getByText("edit_form")).toBeInTheDocument();
    expect(screen.getByText("export_csv")).toBeInTheDocument();
    expect(screen.getByText("delete_form")).toBeInTheDocument();
    expect(screen.queryByText("download_all")).not.toBeInTheDocument();
  });

  it("should also show download_all for a default status when finish_num is greater than 0.", async () => {
    mockRedux();
    const { screen, user } = setup(
      <Status
        item={{ ...baseItem, finish_num: 2 }}
        status={formStatus.unpublish}
      />,
    );

    await user.click(screen.getByTestId("icon-more"));

    expect(screen.getByText("download_all")).toBeInTheDocument();
  });

  it("should show get_form_link and unpublish for a publish status.", async () => {
    mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.publish} />,
    );

    await user.click(screen.getByTestId("icon-more"));

    expect(screen.getByText("get_form_link")).toBeInTheDocument();
    expect(screen.getByText("unpublish")).toBeInTheDocument();
    expect(screen.queryByText("export_csv")).not.toBeInTheDocument();
  });

  it("should show export_csv and delete_form for a completed/terminated status.", async () => {
    mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.completed} />,
    );

    await user.click(screen.getByTestId("icon-more"));

    expect(screen.getByText("export_csv")).toBeInTheDocument();
    expect(screen.getByText("delete_form")).toBeInTheDocument();
    expect(screen.queryByText("edit_form")).not.toBeInTheDocument();
  });

  it("should dispatch putPublicFormStatus with publish status on publish click.", async () => {
    const dispatchMock = mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.unpublish} />,
    );

    await user.click(screen.getByTestId("icon-more"));
    await user.click(screen.getByText("publish"));

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "PUT_PUBLIC_FORM_STATUS",
      data: { form_id: baseItem.id, status: "publish" },
    });
  });

  it("should navigate to the edit page on edit_form click.", async () => {
    const routerPush = jest.fn();
    useRouter.mockReturnValue({ push: routerPush });
    mockRedux();

    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.unpublish} />,
    );

    await user.click(screen.getByTestId("icon-more"));
    await user.click(screen.getByText("edit_form"));

    expect(routerPush).toHaveBeenCalledWith(
      `/public-form/prepare-doc?id=${baseItem.id}`,
    );
  });

  it("should dispatch getPublicFormCsv directly when there are no search keys.", async () => {
    const dispatchMock = mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.unpublish} />,
    );

    await user.click(screen.getByTestId("icon-more"));
    await user.click(screen.getByText("export_csv"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({ type: "GET_PUBLIC_FORM_CSV" }),
    );
  });

  it("should open the publicFormCsv modal when search keys exist.", async () => {
    const dispatchMock = mockRedux();
    const { screen, user } = setup(
      <Status
        item={{ ...baseItem, search_keys: ["name"] }}
        status={formStatus.unpublish}
      />,
    );

    await user.click(screen.getByTestId("icon-more"));
    await user.click(screen.getByText("export_csv"));

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "open_modal",
        payload: expect.objectContaining({
          modalType: "publicFormCsv",
          modalData: expect.objectContaining({ searchKeys: ["name"] }),
        }),
      }),
    );
  });

  it("should dispatch putPublicFormCompress on download_all click.", async () => {
    const dispatchMock = mockRedux();
    const { screen, user } = setup(
      <Status
        item={{ ...baseItem, finish_num: 3 }}
        status={formStatus.unpublish}
      />,
    );

    await user.click(screen.getByTestId("icon-more"));
    await user.click(screen.getByText("download_all"));

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "PUT_PUBLIC_FORM_COMPRESS",
      data: { form_id: baseItem.id },
    });
  });

  it("should open a confirm modal that deletes the form when confirmed on delete_form click.", async () => {
    const dispatchMock = mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.unpublish} />,
    );

    await user.click(screen.getByTestId("icon-more"));
    await user.click(screen.getByText("delete_form"));

    const openModalCall = dispatchMock.mock.calls.find(
      ([action]) => action.type === "open_modal",
    );
    expect(openModalCall).toBeTruthy();

    const { modalData } = openModalCall[0].payload;
    expect(modalData.title).toBe("public_form_delete_confirm_title");

    modalData.handleConfirm();

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "DELETE_PUBLIC_FORM",
      data: { form_id: baseItem.id },
    });
    expect(dispatchMock).toHaveBeenCalledWith({ type: "close_modal" });
  });

  it("should open a confirm modal that unpublishes the form when confirmed on unpublish click.", async () => {
    const dispatchMock = mockRedux();
    const { screen, user } = setup(
      <Status item={baseItem} status={formStatus.publish} />,
    );

    await user.click(screen.getByTestId("icon-more"));
    await user.click(screen.getByText("unpublish"));

    const openModalCall = dispatchMock.mock.calls.find(
      ([action]) => action.type === "open_modal",
    );
    expect(openModalCall).toBeTruthy();

    const { modalData } = openModalCall[0].payload;
    expect(modalData.title).toBe("public_form_unpublish_confirm_title");

    modalData.handleConfirm();

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "PUT_PUBLIC_FORM_STATUS",
      data: { form_id: baseItem.id, status: "unpublish" },
    });
  });
});
