import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../helpers/redux";
import ListAssignesContainer from "../../../containers/ListAssignes";
import { MODAL_TYPE, STAGE_ACTION } from "../../../constants/constants";

jest.mock("react-redux");
jest.mock("next-i18next", () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

const mockListAssignes = jest.fn(() => <div data-testid="list-assignes" />);
jest.mock(
  "../../../components/ListAssignes",
  () => (props) => mockListAssignes(props),
);

jest.mock(
  "../../../components/Button",
  () =>
    function Button({ id, handleEvent, children }) {
      return (
        <button data-testid="add-btn" id={id} onClick={handleEvent}>
          {children}
        </button>
      );
    },
);

describe("containers/ListAssignes", () => {
  mockReduxBeforeAll();

  beforeEach(() => {
    mockListAssignes.mockClear();
  });

  const signer = { key: 0, uid: "user-1", name: "A", email: "a@test.com" };

  it("should render the assignes list and add button when there are items.", () => {
    mockRedux({});

    const { screen } = setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={[signer]}
        setAssignes={jest.fn()}
      />,
    );

    expect(screen.getByTestId("list-assignes")).toBeInTheDocument();
    expect(screen.getByTestId("add-btn")).toBeInTheDocument();
    expect(screen.getByText("add_other")).toBeInTheDocument();
  });

  it("should not render the list when assignes is empty.", () => {
    mockRedux({});

    const { screen } = setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={[]}
        setAssignes={jest.fn()}
      />,
    );

    expect(screen.queryByTestId("list-assignes")).not.toBeInTheDocument();
  });

  it("should hide the add button when isReadOnly is true.", () => {
    mockRedux({});

    const { screen } = setup(
      <ListAssignesContainer
        isReadOnly
        isNullable
        assignes={[signer]}
        setAssignes={jest.fn()}
      />,
    );

    expect(screen.queryByTestId("add-btn")).not.toBeInTheDocument();
  });

  it("should hide the add button once there are more than 99 assignes.", () => {
    mockRedux({});
    const manyAssignes = Array.from({ length: 100 }, (_, key) => ({
      key,
      uid: `user-${key}`,
    }));

    const { screen } = setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={manyAssignes}
        setAssignes={jest.fn()}
      />,
    );

    expect(screen.queryByTestId("add-btn")).not.toBeInTheDocument();
  });

  it("should auto-add an empty assigne when the list is empty and not nullable.", () => {
    mockRedux({});
    const setAssignesMock = jest.fn();

    setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable={false}
        assignes={[]}
        setAssignes={setAssignesMock}
      />,
    );

    expect(setAssignesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        isAdd: true,
        newItems: expect.arrayContaining([
          expect.objectContaining({ action: STAGE_ACTION.sign }),
        ]),
      }),
    );
  });

  it("should not auto-add when the list is empty and not nullable but position is cc.", () => {
    mockRedux({});
    const setAssignesMock = jest.fn();

    setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable={false}
        assignes={[]}
        setAssignes={setAssignesMock}
        position="cc"
      />,
    );

    expect(setAssignesMock).not.toHaveBeenCalled();
  });

  it("should append a new empty assigne with the review action when adding at the review position.", async () => {
    mockRedux({});
    const setAssignesMock = jest.fn();

    const { screen, user } = setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={[signer]}
        setAssignes={setAssignesMock}
        position="review"
      />,
    );

    expect(screen.getByText("add_reviewer")).toBeInTheDocument();

    await user.click(screen.getByTestId("add-btn"));

    expect(setAssignesMock).toHaveBeenCalledWith(
      expect.objectContaining({
        isAdd: true,
        newItems: expect.arrayContaining([
          expect.objectContaining({ action: STAGE_ACTION.review }),
        ]),
      }),
    );
  });

  it("should not add a new assigne when isReadOnly is true even if triggered.", () => {
    mockRedux({});
    const setAssignesMock = jest.fn();

    setup(
      <ListAssignesContainer
        isReadOnly
        isNullable={false}
        assignes={[]}
        setAssignes={setAssignesMock}
      />,
    );

    expect(setAssignesMock).not.toHaveBeenCalled();
  });

  it("should forward onModify to update the matching assigne by key.", () => {
    mockRedux({});
    const setAssignesMock = jest.fn();

    setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={[signer]}
        setAssignes={setAssignesMock}
      />,
    );

    const { onModify } = mockListAssignes.mock.calls[0][0];
    const updated = { ...signer, name: "Updated" };
    onModify(updated);

    expect(setAssignesMock).toHaveBeenCalledWith({ newItems: [updated] });
  });

  it("should forward onDelete to remove the target assigne.", () => {
    mockRedux({});
    const setAssignesMock = jest.fn();

    setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={[signer]}
        setAssignes={setAssignesMock}
      />,
    );

    const { onDelete } = mockListAssignes.mock.calls[0][0];
    onDelete(signer);

    expect(setAssignesMock).toHaveBeenCalledWith({ newItems: [] });
  });

  it("should forward onMove to reorder assignes and reindex their keys.", () => {
    mockRedux({});
    const setAssignesMock = jest.fn();
    const secondSigner = { key: 1, uid: "user-2" };

    setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={[signer, secondSigner]}
        setAssignes={setAssignesMock}
      />,
    );

    const { onMove } = mockListAssignes.mock.calls[0][0];
    onMove({ oldIndex: 0, newIndex: 1 });

    expect(setAssignesMock).toHaveBeenCalledWith({
      newItems: [
        { ...secondSigner, key: 0 },
        { ...signer, key: 1 },
      ],
    });
  });

  it("should open the signer settings modal and set params when onMore is triggered.", () => {
    const dispatchMock = mockRedux({});
    const setAssignesMock = jest.fn();

    const { screen } = setup(
      <ListAssignesContainer
        isReadOnly={false}
        isNullable
        assignes={[signer]}
        allAssignes={[signer]}
        setAssignes={setAssignesMock}
        position="assignFields"
      />,
    );

    expect(screen.getByTestId("add-btn")).toHaveAttribute(
      "id",
      "Edit-AddSigner-GetSignatures",
    );

    const { onMore } = mockListAssignes.mock.calls[0][0];
    onMore(signer);

    expect(dispatchMock).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "SET_SIGNER_SETTINGS_PARAMS",
        payload: expect.objectContaining({
          signerSettingsPosition: "assignFields",
          signerSettingsUid: signer.uid,
          signerSettingsSigners: [signer],
        }),
      }),
    );
    expect(dispatchMock).toHaveBeenCalledWith({
      type: "open_modal",
      payload: { modalType: MODAL_TYPE.signerSettings },
    });
  });
});
