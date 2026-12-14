import eventListeners from "../../../../redux/sagas/create";
import { getWorker, respondTo, runWorkerSaga } from "../testUtils";
import {
  POST_SIGN_AND_SEND,
  POST_SIGN_AND_SEND_SUC,
  POST_SIGN_AND_SEND_FAL,
} from "../../../../constants/createTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  CLOSE_TOAST,
} from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";

// NOTE: genStateChange (redux/sagas/socket.js) is the websocket "task status

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../redux/sagas/socket", () => ({
  genStateChange: jest.fn(() => ({ status: "done" })),
}));
jest.mock("../../../../apis/create", () => ({
  postSignAndSend: jest.fn(),
}));
// NOTE: redux/sagas/create.js unconditionally imports apis/sign at

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, POST_SIGN_AND_SEND);
const originalFetch = global.fetch;

describe("Redux-saga create/postSignAndSend", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    global.fetch = jest.fn(() => Promise.resolve({}));
  });

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it("should sign the fields, upload the file and dispatch success actions on the happy path", async () => {
    createApi.postSignAndSend.mockResolvedValue({
      data: { upload_link: "upload-link", task_id: "task-1" },
    });
    const data = {
      file_name: "doc.pdf",
      files: [new File(["pdf"], "doc.pdf", { type: "application/pdf" })],
      stages: [
        {
          id: "obj-1",
          type: "text",
          page: 1,
          coords: [0, 0, 1, 1],
          raw: "hello",
        },
      ],
    };

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      {
        getState: () => ({ pdf: { viewport: [{}], pdfRotates: [0] } }),
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );

    expect(createApi.postSignAndSend).toHaveBeenCalledWith({
      file_name: "doc.pdf",
      pdf_object_info: ["obj-1"],
      xfdf_info: [
        {
          field_type: "text",
          object_id: "obj-1",
          page: 0,
          is_date: undefined,
          style: undefined,
          coord: { mocked: true },
          options: undefined,
        },
      ],
      sign_info: [
        { object_id: "obj-1", type: "text", value: "hello", style: undefined },
      ],
    });
    expect(dispatched).toEqual([
      { type: POST_SIGN_AND_SEND_SUC },
      {
        type: OPEN_TOAST,
        payload: toastStatus.postSignAndSendSuc,
        toastId: "Edit-Field-Send-Suc-SignYourself",
      },
      { type: CLOSE_MODAL },
    ]);
  });

  it("should dispatch POST_SIGN_AND_SEND_FAL and noFields toast when there are no stages", async () => {
    const dispatched = await runWorkerSaga(
      worker,
      { data: { file_name: "doc.pdf", files: [], stages: [] } },
      { getState: () => ({ pdf: { viewport: [{}], pdfRotates: [0] } }) },
    );

    expect(createApi.postSignAndSend).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: POST_SIGN_AND_SEND_FAL },
      { type: OPEN_TOAST, payload: toastStatus.noFields },
    ]);
  });
});
