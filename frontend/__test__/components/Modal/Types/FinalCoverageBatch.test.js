import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import Groups from "../../../../components/Modal/Types/SigningGroupImport/Groups";
import AttachmentField from "../../../../components/Modal/Types/AttachmentField";
import DateManual from "../../../../components/Modal/Types/CreateConfirm/DateManual";

jest.mock("react-redux");
jest.mock("react-i18next", () => ({
  useTranslation: () => ({ t: (key) => key }),
}));
jest.mock("next-i18next", () => ({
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
  "../../../../components/Checkbox",
  () =>
    function Checkbox({ onToggle }) {
      return (
        <input aria-label="checkbox" type="checkbox" onChange={onToggle} />
      );
    },
);
jest.mock(
  "../../../../containers/SelectAssignes",
  () =>
    function SelectAssignes({ setAssigneFocusLocal }) {
      return (
        <button
          onClick={() => setAssigneFocusLocal({ uid: "u1", name: "Ada" })}
        >
          select-signer
        </button>
      );
    },
);
jest.mock(
  "../../../../containers/Dropzone",
  () =>
    function Dropzone() {
      return <span>dropzone</span>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/SigningGroupImport/Groups/styled",
  () => ({
    Wrapper: ({ children }) => <div>{children}</div>,
    Placeholder: ({ children }) => <div>{children}</div>,
    WrapperGroup: ({ children, onClick }) => (
      <button onClick={onClick}>{children}</button>
    ),
    Name: ({ children }) => <span>{children}</span>,
    Col: ({ children }) => <span>{children}</span>,
    WrapperIcon: ({ children }) => <span>{children}</span>,
    Tip: ({ children }) => <span>{children}</span>,
    WrapperLink: ({ children, onClick }) => (
      <button onClick={onClick}>{children}</button>
    ),
  }),
);
jest.mock(
  "../../../../components/Pagination",
  () =>
    function Pagination({ onTabClick }) {
      return <button onClick={() => onTabClick(2)}>page</button>;
    },
);
jest.mock(
  "../../../../components/Loaders/SigningGroups",
  () =>
    function Loader() {
      return <span>loading</span>;
    },
);
jest.mock("../../../../apis/settings", () => ({
  getSigningGroup: jest.fn(async () => ({
    data: {
      combinations: [
        {
          combination_id: "g1",
          name: "Group",
          details: [],
          share_info: { share_by_me: true },
        },
      ],
      total_pages: 2,
    },
  })),
}));
jest.mock("../../../../helpers/signingGroup", () => ({
  getCompleteSigners: jest.fn(async () => []),
}));
jest.mock("react-dates/initialize", () => ({}));
jest.mock("react-dates", () => ({
  SingleDatePicker: ({ onDateChange }) => (
    <button
      onClick={() =>
        onDateChange({ _isValid: true, format: () => "2030/01/01" })
      }
    >
      calendar
    </button>
  ),
}));
jest.mock("react-dates/lib/css/_datepicker.css", () => ({}));

const makeState = (overrides = {}) => ({
  modalCache: {
    SigningGroupImportGroups: null,
    SigningGroupImportPages: 1,
    SigningGroupImportPage: 1,
    ...overrides.modalCache,
  },
  create: {
    attachments: [],
    isEnvelope: false,
    fileFocus: { fileId: "file-1" },
    ...overrides.create,
  },
  ...overrides,
});

mockReduxBeforeAll();

describe("final modal coverage batch", () => {
  it("should load and select signing groups", async () => {
    const setGroupFocus = jest.fn();
    const dispatch = mockRedux(
      makeState({
        modalCache: {
          SigningGroupImportGroups: [
            {
              combination_id: "g1",
              name: "Group",
              details: [],
              share_info: {},
            },
          ],
        },
      }),
    );
    const { screen, user } = setup(
      <Groups groupFocus={null} setGroupFocus={setGroupFocus} />,
    );
    await user.click(screen.getByText("Group"));
    await user.click(screen.getByText("page"));
    expect(setGroupFocus).toHaveBeenCalled();
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "SET_SIGNING_GROUP_IMPORT_PARAMS" }),
    );
  });

  it("should add an attachment field for a selected signer", async () => {
    const dispatch = mockRedux(makeState());
    const { screen, user } = setup(
      <AttachmentField onModalClose={jest.fn()} />,
    );
    await user.type(
      screen.getByPlaceholderText("file_placeholder"),
      "passport.pdf",
    );
    await user.click(screen.getByText("select-signer"));
    await user.click(screen.getByText("btn_confirm"));
    expect(dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: "setAttachments" }),
    );
  });

  it("should update a manually selected date", async () => {
    const onUpdate = jest.fn();
    mockRedux(makeState());
    const { screen, user } = setup(
      <DateManual deadline={7} onUpdate={onUpdate} />,
    );
    await user.click(screen.getByText("calendar"));
    expect(onUpdate).toHaveBeenCalledWith("2030/01/01");
  });
});
