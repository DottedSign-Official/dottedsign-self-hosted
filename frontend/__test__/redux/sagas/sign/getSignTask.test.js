import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_SIGN_TASK,
  GET_SIGN_TASK_SUC,
  GET_SIGN_TASK_FAL,
  SET_FILE_URL,
} from "../../../../constants/signTypes";
import { SET_USER } from "../../../../constants/authTypes";
import { OPEN_MODAL, OPEN_COVER } from "../../../../constants/commonTypes";
import {
  PDF_TASK_STATUS,
  PDF_TASK_WARNING,
  PDF_TASK_HINT,
  AUTH_ERROR,
  GROUP_HINT,
  MODAL_TYPE,
  COMMON_ERROR,
  PREVIEW_ERROR,
} from "../../../../constants/constants";
import * as signApi from "../../../../apis/sign";
import { getDoc, getPdfDocDataURL } from "../../../../helpers/others";
import getAllViewport from "../../../../helpers/getViewport";
import xfdf2Obj from "../../../../helpers/xfdf";

jest.mock("../../../../apis/sign", () => ({
  getSignTask: jest.fn(),
  putSigns: jest.fn(),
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

const worker = getWorker(eventListeners, GET_SIGN_TASK);

const baseGetState =
  (user = { confirmed: true }) =>
  () => ({
    auth: { user },
    sign: { taskUuid: null, code: null },
    create: { fileUrl: undefined },
  });

describe("Redux-saga sign/getSignTask", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    getDoc.mockResolvedValue({ numPages: 1 });
    getPdfDocDataURL.mockResolvedValue("data:pdf");
    getAllViewport.mockResolvedValue({ viewport: [{}], rotates: [0] });
    xfdf2Obj.mockReturnValue([]);
  });

  it("should dispatch SET_FILE_URL then GET_SIGN_TASK_SUC on the non-envelope happy path", async () => {
    signApi.getSignTask.mockResolvedValue({
      data: {
        task_owner_info: { name: "Me", email: "me@x.com" },
        envelope_owner_info: null,
        stage_infos: [],
        task_id: "t1",
        envelope_id: null,
        current_stage_ids: [],
        current_member_turn: false,
        forget_remind: false,
        need_otp_verify: false,
        deadline: null,
        expire_remind: false,
        remind_days_before_expire: null,
        receiver_lang: "en",
        message: null,
        completed_message: null,
        expires_in_days: null,
        download_link: "https://example.com/f.pdf",
        complete_link: null,
        file_name: "doc.pdf",
        envelope_name: null,
        identity_verify_token: null,
        navbar: null,
        pdf: null,
        hint: null,
        resultType: null,
        reference_links: null,
        completed_reference_links: null,
        reference_setting: null,
        completed_reference_setting: null,
        task_infos: null,
        cc_info: null,
        review_info: null,
        status: PDF_TASK_STATUS.waiting,
        access_info: null,
        viewable_attachments: [],
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState() },
    );

    expect(dispatched[0]).toEqual({
      type: SET_FILE_URL,
      payload: { url: "data:pdf" },
    });
    expect(dispatched[1].type).toBe(GET_SIGN_TASK_SUC);
    expect(dispatched[1].payload).toMatchObject({
      task_id: "t1",
      envelope_id: null,
      owner: "Me",
      owner_email: "me@x.com",
      isOwner: true,
      isMyTurn: false,
      pageInvolvers: {},
      involved: [],
      taskBlocks: [],
      stage_infos: [],
      filename: "doc.pdf",
      download_link: "data:pdf",
    });
  });

  it("should short-circuit with GET_SIGN_TASK_SUC(loginFirst) for error_code 401030", async () => {
    signApi.getSignTask.mockResolvedValue({
      error_code: 401030,
      task_status: PDF_TASK_STATUS.waiting,
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1", envelopeId: null } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          signTaskStatus: PDF_TASK_STATUS.waiting,
          hint: AUTH_ERROR.loginFirst,
          task_id: "t1",
          envelope_id: null,
        },
      },
    ]);
  });

  it("should dispatch GET_SIGN_TASK_SUC + OPEN_COVER(guestSignSucc) for error_code 403037 on a completed task", async () => {
    signApi.getSignTask.mockResolvedValue({
      error_code: 403037,
      task_status: PDF_TASK_STATUS.completed,
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          signTaskStatus: PDF_TASK_STATUS.completed,
          isSigningDone: true,
          warning: PDF_TASK_WARNING.guestSignSucc,
        },
      },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.guestSignSucc },
      },
    ]);
  });

  it("should open the fast-signing consent modal for error_code 403037 on a non-completed task", async () => {
    signApi.getSignTask.mockResolvedValue({
      error_code: 403037,
      task_status: PDF_TASK_STATUS.waiting,
      signer_name: "Guest",
      signer_email: "guest@x.com",
      owner_email: "owner@x.com",
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1", code: "abc" } },
      { getState: baseGetState() },
    );

    expect(dispatched[0]).toEqual({
      type: GET_SIGN_TASK_SUC,
      payload: { isFastSigning: true, code: "abc" },
    });
    expect(dispatched[1]).toEqual({
      type: SET_USER,
      payload: {
        user: {
          isVerified: true,
          confirmed: true,
          isFake: true,
          name: "Guest",
          email: "guest@x.com",
          qsOwnerEmail: "owner@x.com",
        },
      },
    });
    expect(dispatched[2].type).toBe(OPEN_MODAL);
    expect(dispatched[2].payload.modalType).toBe(MODAL_TYPE.consent);
  });

  it("should dispatch GET_SIGN_TASK_SUC(accessDeny) for error_code 403036", async () => {
    signApi.getSignTask.mockResolvedValue({
      error_code: 403036,
      task_status: PDF_TASK_STATUS.waiting,
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          signTaskStatus: PDF_TASK_STATUS.waiting,
          warning: PDF_TASK_WARNING.accessDeny,
        },
      },
    ]);
  });

  it("should dispatch GET_SIGN_TASK_SUC(taskSuspended) for error_code 400900", async () => {
    signApi.getSignTask.mockResolvedValue({
      error_code: 400900,
      task_status: PDF_TASK_STATUS.waiting,
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1", envelopeId: null } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          signTaskStatus: PDF_TASK_STATUS.waiting,
          hint: GROUP_HINT.taskSuspended,
          task_id: "t1",
          envelope_id: null,
        },
      },
    ]);
  });

  it("should dispatch GET_SIGN_TASK_SUC + OPEN_COVER(codeExpired) for error_code 403035", async () => {
    signApi.getSignTask.mockResolvedValue({
      error_code: 403035,
      task_status: PDF_TASK_STATUS.expired,
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_SUC,
        payload: {
          signTaskStatus: PDF_TASK_STATUS.expired,
          warning: PDF_TASK_WARNING.codeExpired,
        },
      },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.codeExpired },
      },
    ]);
  });

  it("should dispatch GET_SIGN_TASK_SUC(declined hint) for error_code 403048", async () => {
    signApi.getSignTask.mockResolvedValue({ error_code: 403048 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_SUC,
        payload: { hint: PDF_TASK_HINT.declined },
      },
    ]);
  });

  it("should dispatch GET_SIGN_TASK_FAL + OPEN_COVER(taskDeleted) for error_code 400033", async () => {
    signApi.getSignTask.mockResolvedValue({
      error_code: 400033,
      task_status: PDF_TASK_STATUS.deleted,
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_FAL,
        payload: {
          signTaskStatus: PDF_TASK_STATUS.deleted,
          warning: PREVIEW_ERROR.fileDeleted,
        },
      },
      {
        type: OPEN_COVER,
        payload: { coverType: PDF_TASK_WARNING.taskDeleted },
      },
    ]);
  });

  it("should dispatch GET_SIGN_TASK_FAL(deny) when the user is unconfirmed and not involved on an in-process task", async () => {
    signApi.getSignTask.mockResolvedValue({
      data: {
        task_owner_info: { name: "Owner", email: "owner@x.com" },
        stage_infos: [{ name: "Someone Else" }],
        status: PDF_TASK_STATUS.waiting,
        access_info: null,
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState({ confirmed: false }) },
    );

    expect(dispatched).toEqual([
      { type: GET_SIGN_TASK_FAL, payload: { hint: PDF_TASK_HINT.deny } },
    ]);
  });

  it("should dispatch GET_SIGN_TASK_FAL(needConfirm) when the user is unconfirmed but involved on an in-process task", async () => {
    signApi.getSignTask.mockResolvedValue({
      data: {
        task_owner_info: { name: "Owner", email: "owner@x.com" },
        stage_infos: [{ name: "Me" }],
        status: PDF_TASK_STATUS.waiting,
        access_info: null,
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState({ confirmed: false }) },
    );

    expect(dispatched).toEqual([
      {
        type: GET_SIGN_TASK_FAL,
        payload: { hint: AUTH_ERROR.needConfirm },
      },
    ]);
  });

  it("should open a generic error cover when the pdf viewport cannot be resolved", async () => {
    getAllViewport.mockResolvedValue(null);
    signApi.getSignTask.mockResolvedValue({
      data: {
        task_owner_info: { name: "Me", email: "me@x.com" },
        stage_infos: [],
        task_id: "t1",
        current_stage_ids: [],
        download_link: "https://example.com/f.pdf",
        status: PDF_TASK_STATUS.waiting,
        access_info: null,
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { taskId: "t1" } },
      { getState: baseGetState() },
    );

    expect(dispatched).toEqual([
      { type: OPEN_COVER, payload: { coverType: COMMON_ERROR.error } },
    ]);
  });
});
