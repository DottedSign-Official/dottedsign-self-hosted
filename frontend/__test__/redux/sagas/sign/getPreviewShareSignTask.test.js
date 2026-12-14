import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_PREVIEW_SHARE_SIGN_TASK,
  SET_FILE_URL,
  GET_SIGN_TASK_SUC,
} from "../../../../constants/signTypes";
import { OPEN_COVER } from "../../../../constants/commonTypes";
import {
  COMMON_ERROR,
  PREVIEW_SHARE_TASK_WARNING,
} from "../../../../constants/constants";
import * as signApi from "../../../../apis/sign";
import { getDoc, getPdfDocDataURL } from "../../../../helpers/others";
import getAllViewport from "../../../../helpers/getViewport";
import xfdf2Obj from "../../../../helpers/xfdf";

jest.mock("../../../../apis/sign", () => ({
  getPreviewShareSignTask: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("../../../../helpers/others", () => ({
  ...jest.requireActual("../../../../helpers/others"),
  getDoc: jest.fn(),
  getPdfDocDataURL: jest.fn(),
}));
jest.mock("../../../../helpers/getViewport", () => jest.fn());
jest.mock("../../../../helpers/xfdf", () => jest.fn());

const worker = getWorker(eventListeners, GET_PREVIEW_SHARE_SIGN_TASK);
const getState = () => ({ create: { fileUrl: undefined } });

describe("Redux-saga sign/getPreviewShareSignTask", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDoc.mockResolvedValue({ numPages: 1 });
    getPdfDocDataURL.mockResolvedValue("data:pdf");
    getAllViewport.mockResolvedValue({ viewport: [{}], rotates: [0] });
    xfdf2Obj.mockReturnValue([]);
  });

  it("should build the SET_FILE_URL + GET_SIGN_TASK_SUC payload on the non-envelope happy path", async () => {
    signApi.getPreviewShareSignTask.mockResolvedValue({
      data: {
        envelope_id: null,
        task_owner_info: { name: "Owner", email: "owner@x.com" },
        envelope_owner_info: null,
        stage_infos: [],
        current_member_turn: false,
        own_by_me: false,
        forget_remind: false,
        need_otp_verify: false,
        deadline: null,
        expire_remind: false,
        remind_days_before_expire: null,
        receiver_lang: "en",
        message: null,
        download_link: "https://example.com/f.pdf",
        complete_link: null,
        decline_reasons: [],
        file_name: "doc.pdf",
        task_infos: null,
        cc_info: null,
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { code: "c1", sign_task_id: "t1", envelope_id: null } },
      { getState },
    );

    expect(dispatched[0]).toEqual({
      type: SET_FILE_URL,
      payload: { url: "data:pdf" },
    });
    expect(dispatched[1].type).toBe(GET_SIGN_TASK_SUC);
    expect(dispatched[1].payload).toMatchObject({
      owner: "Owner",
      owner_email: "owner@x.com",
      isMyTurn: false,
      pageInvolvers: {},
      involved: [],
      taskBlocks: [],
      stage_infos: [],
      download_link: "data:pdf",
      filename: "doc.pdf",
      decline_enable: false,
      forward_enable: false,
    });
  });

  it("should forward code, sign_task_id and envelope_id to the api", async () => {
    signApi.getPreviewShareSignTask.mockResolvedValue({ error_code: 400061 });

    await runWorkerSaga(
      worker,
      { data: { code: "c1", sign_task_id: "t1", envelope_id: "427" } },
      { getState },
    );

    expect(signApi.getPreviewShareSignTask).toHaveBeenCalledWith({
      code: "c1",
      sign_task_id: "t1",
      envelope_id: "427",
    });
  });

  it("should map a known error_code to its cover type", async () => {
    signApi.getPreviewShareSignTask.mockResolvedValue({ error_code: 400061 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { code: "c1", sign_task_id: "t1", envelope_id: null } },
      { getState },
    );

    expect(dispatched).toEqual([
      {
        type: OPEN_COVER,
        payload: { coverType: PREVIEW_SHARE_TASK_WARNING.invalidPreviewCode },
      },
    ]);
  });

  it("should fall back to the generic error cover type for an unmapped error_code", async () => {
    signApi.getPreviewShareSignTask.mockResolvedValue({ error_code: 999999 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { code: "c1", sign_task_id: "t1", envelope_id: null } },
      { getState },
    );

    expect(dispatched).toEqual([
      { type: OPEN_COVER, payload: { coverType: COMMON_ERROR.error } },
    ]);
  });
});
