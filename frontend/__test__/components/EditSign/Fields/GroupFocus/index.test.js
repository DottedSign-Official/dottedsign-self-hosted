import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../../helpers/redux";
import GroupFocus from "../../../../../components/EditSign/Fields/GroupFocus";
import { fieldTypes, MODAL_TYPE } from "../../../../../constants/constants";

jest.mock("react-redux");
jest.mock(
  "../../../../../components/Icon",
  () =>
    function Icon({ type, src }) {
      return (
        <span
          data-testid={`icon-${type || src}`}
          data-type={type}
          data-src={src}
        />
      );
    },
);
jest.mock("../../../../../helpers/conditionalHook", () => ({
  useConditionalChecks: () => ({
    checkConditionalDepend: jest.fn().mockReturnValue(false),
  }),
}));

describe("EditSign Fields GroupFocus", () => {
  mockReduxBeforeAll();

  let containerDiv;
  beforeEach(() => {
    jest.clearAllMocks();
    containerDiv = document.createElement("div");
    containerDiv.id = "pageContainer1";
    document.body.appendChild(containerDiv);
  });

  afterEach(() => {
    containerDiv.remove();
  });

  const defaultCreateState = {
    stages: [
      {
        id: "field-1",
        field_group_object_id: "grp-1",
        coords: [50, 50, 150, 150],
        page: 1,
        type: fieldTypes.radio,
        options: { default: false },
        assigne: { key: 0 },
      },
    ],
    fieldGroups: [
      {
        field_group_object_id: "grp-1",
        field_group_type: fieldTypes.radio,
        options: { force: true, read_only: false },
      },
    ],
  };

  const defaultPdfState = {
    viewport: [{ width: 800, height: 1000 }],
    scaleArr: [1],
  };

  const focusObj = {
    id: "field-1",
    field_group_object_id: "grp-1",
    type: fieldTypes.radio,
    coords: [50, 50, 150, 150],
    page: 1,
    assigne: { key: 0 },
  };

  it("should return null if focusObj is not a valid checkbox/radio group field.", () => {
    mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });

    const { container } = setup(
      <GroupFocus
        stages={defaultCreateState.stages}
        focusObj={{ id: "f-1", type: "text" }}
      />,
    );

    expect(container.firstChild).toBeNull();
  });

  it("should render group focus controls when focusObj matches radio/checkbox group.", () => {
    mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });

    const { screen } = setup(
      <GroupFocus
        stages={defaultCreateState.stages}
        focusObj={focusObj}
        isViewOnly={false}
        isInsertable={false}
        setFocusObj={jest.fn()}
        setStages={jest.fn()}
        setFieldGroups={jest.fn()}
        setIsGroupFocusEditing={jest.fn()}
      />,
    );

    expect(screen.getByTestId("icon-close")).toBeInTheDocument();
  });

  it("should handle delete click and invoke setStages and setFieldGroups.", async () => {
    mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });
    const setStagesMock = jest.fn();
    const setFieldGroupsMock = jest.fn();

    const { user, screen } = setup(
      <GroupFocus
        stages={defaultCreateState.stages}
        focusObj={focusObj}
        isViewOnly={false}
        isInsertable={false}
        setFocusObj={jest.fn()}
        setStages={setStagesMock}
        setFieldGroups={setFieldGroupsMock}
        setIsGroupFocusEditing={jest.fn()}
      />,
    );

    const closeIcon = screen.getByTestId("icon-close");
    await user.click(closeIcon);

    expect(setStagesMock).toHaveBeenCalled();
    expect(setFieldGroupsMock).toHaveBeenCalled();
  });

  it("should handle more options click and open fieldPropertyGroup modal.", async () => {
    const dispatchMock = mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });

    const { user, screen } = setup(
      <GroupFocus
        stages={defaultCreateState.stages}
        focusObj={focusObj}
        isViewOnly={false}
        isInsertable={false}
        setFocusObj={jest.fn()}
        setStages={jest.fn()}
        setFieldGroups={jest.fn()}
        setIsGroupFocusEditing={jest.fn()}
      />,
    );

    const moreIcon = screen.getByTestId("icon-moreHorizontalWhite");
    await user.click(moreIcon);

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        payload: expect.objectContaining({
          modalType: MODAL_TYPE.fieldPropertyGroup,
        }),
      }),
    );
  });

  it("should handle add option click and add replicated stage.", async () => {
    mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });
    const setStagesMock = jest.fn();

    const { user, screen } = setup(
      <GroupFocus
        stages={defaultCreateState.stages}
        focusObj={focusObj}
        isViewOnly={false}
        isInsertable={false}
        setFocusObj={jest.fn()}
        setStages={setStagesMock}
        setFieldGroups={jest.fn()}
        setIsGroupFocusEditing={jest.fn()}
      />,
    );

    const addIcon = screen.getByTestId("icon-add");
    await user.click(addIcon);

    expect(setStagesMock).toHaveBeenCalled();
  });

  it("should toggle default editing mode on edit default icon click.", async () => {
    mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });

    const { user, screen } = setup(
      <GroupFocus
        stages={defaultCreateState.stages}
        focusObj={focusObj}
        isViewOnly={false}
        isInsertable={false}
        setFocusObj={jest.fn()}
        setStages={jest.fn()}
        setFieldGroups={jest.fn()}
        setIsGroupFocusEditing={jest.fn()}
      />,
    );

    const editDefaultIcon = screen.getByTestId("icon-defaultEdit");
    expect(document.getElementById("default-field-1")).not.toBeInTheDocument();

    await user.click(editDefaultIcon);

    expect(document.getElementById("default-field-1")).toBeInTheDocument();
  });
});
