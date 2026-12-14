import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import FieldProperty from "../../../../components/Modal/Types/FieldPropertyGroup";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));
jest.mock(
  "../../../../components/Icon",
  () =>
    function Icon({ type, src }) {
      return <span data-testid={`icon-${type || src}`} />;
    },
);

describe("Modal Types FieldPropertyGroup", () => {
  mockReduxBeforeAll();

  const getDefaultProps = () => ({
    onModalClose: jest.fn(),
    data: {
      isViewOnly: false,
      isConditionalDepend: false,
      items: [
        {
          id: "field-1",
          type: "radio",
          assigne: { email: "user@example.com", name: "User" },
        },
        {
          id: "field-2",
          type: "radio",
          assigne: { email: "user@example.com", name: "User" },
        },
      ],
      group: {
        field_group_object_id: "grp-1",
        field_group_type: "radio",
        options: { force: false, read_only: false },
      },
      onUpdate: jest.fn(),
    },
  });

  it("should close modal and return null when data items are empty.", () => {
    mockRedux({
      auth: { user: { email: "user@example.com" } },
      create: { stages: [], fieldGroups: [] },
    });
    const onModalCloseMock = jest.fn();
    const { container } = setup(
      <FieldProperty
        onModalClose={onModalCloseMock}
        data={{ isViewOnly: false, items: [] }}
      />,
    );
    expect(onModalCloseMock).toHaveBeenCalled();
    expect(container.firstChild).toBeNull();
  });

  it("should render group settings and trigger onUpdate upon confirm click.", async () => {
    mockRedux({
      auth: { user: { email: "user@example.com" } },
      create: { stages: [], fieldGroups: [] },
    });

    const props = getDefaultProps();
    const { screen, user } = setup(<FieldProperty {...props} />);

    const confirmBtn = screen.getByText("btn_confirm");
    expect(confirmBtn).toBeInTheDocument();

    await user.click(confirmBtn);

    expect(props.data.onUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        group: props.data.group,
        stages: props.data.items,
      }),
    );
    expect(props.onModalClose).toHaveBeenCalled();
  });

  it("should close modal on cancel button click.", async () => {
    mockRedux({
      auth: { user: { email: "user@example.com" } },
      create: { stages: [], fieldGroups: [] },
    });

    const props = getDefaultProps();
    const { screen, user } = setup(<FieldProperty {...props} />);

    const cancelBtn = screen.getByText("btn_cancel");
    await user.click(cancelBtn);

    expect(props.onModalClose).toHaveBeenCalled();
  });
});
