import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../helpers/redux";
import EditSignContainer from "../../../containers/EditSign";
import {
  fieldTypes,
  panelTypes,
  MODAL_TYPE,
} from "../../../constants/constants";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

const mockEditSign = jest.fn(() => <div data-testid="edit-sign" />);
jest.mock("../../../components/EditSign", () => (props) => mockEditSign(props));

jest.mock(
  "../../../containers/SelectAssignes",
  () =>
    function SelectAssignes() {
      return <div data-testid="select-assignes" />;
    },
);

jest.mock(
  "../../../containers/CollapseContent",
  () =>
    function CollapseContent({ childHead, childBody }) {
      return (
        <div data-testid="collapse-content">
          {childHead}
          {childBody}
        </div>
      );
    },
);

describe("containers/EditSign", () => {
  mockReduxBeforeAll();

  const mockState = (overrides = {}) => ({
    create: {
      assigneFocus: { uid: "user-1" },
      fileFocus: { fileId: "file-1" },
    },
    auth: {
      user: { date_format: "YYYY/MM/DD" },
    },
    ...overrides,
  });

  beforeEach(() => {
    mockEditSign.mockClear();
  });

  it("should render field creation title and the select-assignes block when not view-only.", () => {
    mockRedux(mockState());

    const { screen } = setup(<EditSignContainer isViewOnly={false} />);

    expect(screen.getByText("create_field")).toBeInTheDocument();
    expect(screen.getByTestId("select-assignes")).toBeInTheDocument();
    expect(screen.getByTestId("edit-sign")).toBeInTheDocument();
  });

  it("should hide the select-assignes block when isViewOnly is true.", () => {
    mockRedux(mockState());

    const { screen } = setup(<EditSignContainer isViewOnly />);

    expect(screen.queryByTestId("select-assignes")).not.toBeInTheDocument();
    expect(screen.getByTestId("edit-sign")).toBeInTheDocument();
  });

  it("should pass field types to EditSign excluding the profile panel type.", () => {
    mockRedux(mockState());

    setup(<EditSignContainer isViewOnly={false} />);

    const props = mockEditSign.mock.calls[0][0];
    expect(props.types).not.toContain(panelTypes.profile);
    expect(props.types).toContain(panelTypes.sign);
  });

  it("should build a sign field object with forced signature options via getNewObj.", () => {
    mockRedux(mockState());

    setup(<EditSignContainer isViewOnly={false} />);

    const { getNewObj } = mockEditSign.mock.calls[0][0];
    const result = getNewObj({ type: panelTypes.sign, text: "Signature" });

    expect(result.type).toBe(fieldTypes.sign);
    expect(result.options.force).toBe(true);
    expect(result.options.photo).toBe(false);
    expect(result.assigne).toEqual({ uid: "user-1" });
    expect(result.envelopeFileId).toBe("file-1");
  });

  it("should build a date field object with current-only date settings via getNewObj.", () => {
    mockRedux(mockState());

    setup(<EditSignContainer isViewOnly={false} />);

    const { getNewObj } = mockEditSign.mock.calls[0][0];
    const result = getNewObj({ type: panelTypes.date, text: "Date" });

    expect(result.type).toBe(fieldTypes.text);
    expect(result.is_date).toBe(true);
    expect(result.options.date_setting).toBe("current_only");
    expect(result.options.date_format).toBe("YYYY/MM/DD");
  });

  it("should build a checkbox group field object with a group id via getNewObj.", () => {
    mockRedux(mockState());

    setup(<EditSignContainer isViewOnly={false} />);

    const { getNewObj } = mockEditSign.mock.calls[0][0];
    const result = getNewObj({ type: panelTypes.checkboxGroup });

    expect(result.type).toBe(fieldTypes.checkbox);
    expect(result.field_group_object_id).toMatch(/^group_/);
  });

  it("should build a system time field object with the roc year format via getNewObj.", () => {
    mockRedux(mockState());

    setup(<EditSignContainer isViewOnly={false} />);

    const { getNewObj } = mockEditSign.mock.calls[0][0];
    const result = getNewObj({ type: panelTypes.systemTime });

    expect(result.type).toBe(fieldTypes.systemTime);
    expect(result.options.read_only).toBe(true);
    expect(result.text).toBe("input_systemTime_year_roc");
  });

  it("should fall back to the raw panel type and text via getNewObj for unhandled types.", () => {
    mockRedux(mockState());

    setup(<EditSignContainer isViewOnly={false} />);

    const { getNewObj } = mockEditSign.mock.calls[0][0];
    const result = getNewObj({ type: "unknown_type", text: "unknown_text" });

    expect(result.type).toBe("unknown_type");
    expect(result.text).toBe("unknown_text");
  });

  it("should not attach an envelopeFileId when there is no focused file.", () => {
    mockRedux(mockState({ create: { assigneFocus: null, fileFocus: null } }));

    setup(<EditSignContainer isViewOnly={false} />);

    const { getNewObj } = mockEditSign.mock.calls[0][0];
    const result = getNewObj({ type: panelTypes.sign, text: "Signature" });

    expect(result.envelopeFileId).toBeUndefined();
  });

  it("should dispatch openModal with the field property data when onMoreFactory handler runs.", () => {
    const dispatchMock = mockRedux(mockState());

    setup(<EditSignContainer isViewOnly={false} />);

    const { onMoreFactory } = mockEditSign.mock.calls[0][0];
    const createdObj = { id: "field-1", type: fieldTypes.text };
    onMoreFactory(createdObj)();

    expect(dispatchMock).toHaveBeenCalledWith({
      type: "open_modal",
      payload: {
        modalType: MODAL_TYPE.fieldProperty,
        modalData: { fieldObj: createdObj },
      },
    });
  });
});
