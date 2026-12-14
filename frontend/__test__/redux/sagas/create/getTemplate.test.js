import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_TEMPLATE,
  GET_TEMPLATE_SUC,
  GET_TEMPLATE_FAL,
  SET_FILE_URL,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import {
  getDoc,
  getDocFile,
  getPdfDocDataURL,
} from "../../../../helpers/others";
import getAllViewport from "../../../../helpers/getViewport";
import xfdf2Obj from "../../../../helpers/xfdf";

// NOTE: getTemplate parses per-field xfdf via xfdf2Obj + getMyCoord, which is

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({ getTemplate: jest.fn() }));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("../../../../helpers/others", () => ({
  ...jest.requireActual("../../../../helpers/others"),
  getDoc: jest.fn(),
  getDocFile: jest.fn(),
  getPdfDocDataURL: jest.fn(),
}));
jest.mock("../../../../helpers/getViewport", () => jest.fn());
jest.mock("../../../../helpers/xfdf", () => jest.fn());
jest.mock("uuid", () => ({ v1: jest.fn(() => "mock-uuid") }));

const worker = getWorker(eventListeners, GET_TEMPLATE);

describe("Redux-saga create/getTemplate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDoc.mockResolvedValue({ numPages: 1 });
    getDocFile.mockResolvedValue({ name: "doc.pdf" });
    getPdfDocDataURL.mockResolvedValue("data:pdf");
    getAllViewport.mockResolvedValue({ viewport: [{}], rotates: [0] });
    xfdf2Obj.mockReturnValue([]);
  });

  it("should build the transferable draft payload and dispatch GET_TEMPLATE_SUC on the happy path", async () => {
    createApi.getTemplate.mockResolvedValue({
      data: {
        download_link: "https://example.com/tmpl.pdf",
        detail: [{ action: "sign", stage_id: "s1", actor_info: {} }],
        file_name: "doc.pdf",
        has_order: true,
        thumbnail: null,
        share_info: null,
        code: "T-001",
        is_encrypted: false,
        completion_password: null,
        tags: { keyA: true, keyB: false },
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { templateId: "tmpl-1", isTemplateEdit: true } },
      { getState: () => ({ publicForm: { isPublicForm: false } }) },
    );

    expect(createApi.getTemplate).toHaveBeenCalledWith("tmpl-1");
    expect(dispatched).toEqual([
      {
        type: SET_FILE_URL,
        payload: { url: "https://example.com/tmpl.pdf" },
      },
      {
        type: GET_TEMPLATE_SUC,
        payload: {
          fileUrl: "data:pdf",
          fileName: "doc.pdf",
          isOrder: true,
          assignes: [
            {
              key: 0,
              uid: "user-mock-uuid",
              action: "sign",
              stage_setting: {
                forward_enable: false,
                decline_enable: true,
                viewable_in_processing: true,
                viewable_in_completed: true,
                reviewed_skip_confirm: true,
              },
              actor_info: {},
              role: undefined,
            },
          ],
          stages: [],
          fieldGroups: [],
          attachments: [],
          labels: ["keyA"],
          templateId: "tmpl-1",
          isTemplateEdit: true,
          thumbnail: null,
          shareInfo: null,
          templateCode: "T-001",
          templatePages: 1,
          files: [{ name: "doc.pdf" }],
          tmpFiles: [{ name: "doc.pdf" }],
          is_encrypted: false,
          completion_password: null,
        },
      },
    ]);
  });

  it("should dispatch GET_TEMPLATE_FAL and a toast when the api returns an error_code", async () => {
    createApi.getTemplate.mockResolvedValue({ error_code: 404 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { templateId: "tmpl-1", isTemplateEdit: false } },
      { getState: () => ({ publicForm: { isPublicForm: false } }) },
    );

    expect(dispatched).toEqual([
      { type: GET_TEMPLATE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.getTemplateFal },
    ]);
  });
});
