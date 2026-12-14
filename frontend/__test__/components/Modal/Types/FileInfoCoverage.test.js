import "@testing-library/jest-dom";
import React from "react";
import { setup } from "../../../helpers/setup";
import { mockReduxBeforeAll, mockRedux } from "../../../helpers/redux";
import FileInfo from "../../../../components/Modal/Types/FileInfo";

jest.mock("react-redux");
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
  "../../../../components/FilePreview",
  () =>
    function FilePreview() {
      return <span>preview</span>;
    },
);
jest.mock(
  "../../../../components/Loaders/ModalFileStatus",
  () =>
    function Loader() {
      return <span>loading</span>;
    },
);
jest.mock(
  "../../../../components/Modal/Types/FileInfo/status",
  () =>
    function Status({ onResend }) {
      return (
        <>
          <button onClick={() => onResend({ email: "signer@example.com" })}>
            resend
          </button>
          <span>status</span>
        </>
      );
    },
);
jest.mock(
  "../../../../components/Modal/Types/FileInfo/audit",
  () =>
    function Audit() {
      return <span>audit</span>;
    },
);

const data = {
  taskId: "task-1",
  filename: "document.pdf",
  thumbnail: "thumb",
  createTime: "created",
  modifiedTime: "modified",
  stages: [],
};

const makeState = (overrides = {}) => ({
  sign: {
    isLoading: false,
    auditTrail: { audit_trail: [] },
    ...overrides.sign,
  },
  ...overrides,
});

mockReduxBeforeAll();

describe("file information modal", () => {
  it("should render signer status and request audit history", () => {
    mockRedux(makeState());
    const { screen } = setup(
      <FileInfo
        onModalClose={jest.fn()}
        data={{ tabType: "signer_status", data }}
      />,
    );
    expect(screen.getByText("status")).toBeInTheDocument();
    screen.getByText("resend").click();
  });

  it("should render audit trail content", () => {
    mockRedux(makeState());
    const { screen } = setup(
      <FileInfo
        onModalClose={jest.fn()}
        data={{ tabType: "audit_trail", data }}
      />,
    );
    expect(screen.getByText("audit")).toBeInTheDocument();
  });

  it("should show a loader while audit data is unavailable", () => {
    mockRedux(makeState({ sign: { isLoading: true, auditTrail: null } }));
    const { screen } = setup(
      <FileInfo onModalClose={jest.fn()} data={{ tabType: "unknown", data }} />,
    );
    expect(screen.getByText("loading")).toBeInTheDocument();
  });

  it("should render an empty content area for an unknown tab", () => {
    mockRedux(makeState());
    const { screen } = setup(
      <FileInfo onModalClose={jest.fn()} data={{ tabType: "unknown", data }} />,
    );
    expect(screen.getByText("unknown")).toBeInTheDocument();
  });
});
