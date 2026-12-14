import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../helpers/redux";
import EditSign from "../../../components/EditSign";

jest.mock("react-redux");
jest.mock(
  "../../../components/EditPanel",
  () =>
    function EditPanel({ onTypeClick }) {
      return (
        <div data-testid="edit-panel">
          <button
            onClick={() =>
              onTypeClick && onTypeClick({ type: "sign", text: "Signature" })
            }
          >
            Add Signature
          </button>
        </div>
      );
    },
);
jest.mock(
  "../../../components/EditSign/Fields",
  () =>
    function EditSignFields() {
      return <div data-testid="edit-sign-fields" />;
    },
);
jest.mock(
  "../../../components/EditSign/Panels",
  () =>
    function EditSignPanels() {
      return <div data-testid="edit-sign-panels" />;
    },
);
jest.mock(
  "../../../containers/CursorPosition",
  () =>
    function CursorPosition() {
      return <div data-testid="cursor-position" />;
    },
);

describe("EditSign Component", () => {
  mockReduxBeforeAll();

  const defaultCreateState = {
    stages: [],
    fileFocus: { fileId: "file-1" },
    fieldGroups: [],
    isOrder: false,
  };

  const defaultPdfState = {
    isRenderDone: true,
    totalPage: 1,
    viewport: [{ width: 800, height: 1000 }],
  };

  it("should render edit panel and fields when isRenderDone is true.", () => {
    mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });

    const { screen } = setup(
      <EditSign
        getNewObj={jest.fn()}
        types={[]}
        isInsertable={false}
        isViewOnly={false}
      />,
    );

    expect(screen.getByTestId("edit-panel")).toBeInTheDocument();
    expect(screen.getByTestId("edit-sign-fields")).toBeInTheDocument();
  });

  it("should start inserting mode when clicking a tool in edit panel.", async () => {
    const getNewObjMock = jest.fn().mockReturnValue({
      id: "f-1",
      type: "sign",
      coords: [0, 0, 100, 100],
    });

    mockRedux({
      create: defaultCreateState,
      pdf: defaultPdfState,
    });

    const { screen, user } = setup(
      <EditSign
        getNewObj={getNewObjMock}
        types={[]}
        isInsertable={false}
        isViewOnly={false}
      />,
    );

    const addSignBtn = screen.getByText("Add Signature");
    await user.click(addSignBtn);

    expect(getNewObjMock).toHaveBeenCalled();
    expect(screen.getByTestId("cursor-position")).toBeInTheDocument();
  });
});
