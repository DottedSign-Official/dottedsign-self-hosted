import eventListeners from "../../../../redux/sagas/create";
import { getWorker, respondTo, runWorkerSaga } from "../testUtils";
import {
  POST_DRAFT_TO_CREATE,
  POST_CREATE_SUC,
  PUT_DRAFT_FAL,
  SET_CREATE_TYPE,
} from "../../../../constants/createTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  CLOSE_TOAST,
} from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import * as signApi from "../../../../apis/sign";
import { buildDraftState, buildDraftData } from "./draftFixtures";

// NOTE: postDraftToCreate -> modifyDraft -> prepareDraftData run for real.

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({
  putDraft: jest.fn(),
  postDraftStart: jest.fn(),
}));
jest.mock("../../../../apis/sign", () => ({
  getSignTask: jest.fn(),
}));
// NOTE: redux/sagas/create.js unconditionally imports redux/sagas/socket at

jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, POST_DRAFT_TO_CREATE);

describe("Redux-saga create/postDraftToCreate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should put+start the draft and dispatch success actions on the happy path", async () => {
    createApi.putDraft.mockResolvedValue({ data: {} });
    createApi.postDraftStart.mockResolvedValue({});
    signApi.getSignTask.mockResolvedValue({ data: {} });
    const data = buildDraftData({ taskId: "task-1" });

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      {
        getState: () => buildDraftState(),
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );

    expect(createApi.putDraft).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "task-1", has_order: 0 }),
    );
    expect(createApi.postDraftStart).toHaveBeenCalledWith({
      sign_task_id: "task-1",
      src: undefined,
    });
    expect(signApi.getSignTask).toHaveBeenCalledWith({ taskId: "task-1" });
    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "post_draft_to_create" },
      { type: POST_CREATE_SUC },
      {
        type: OPEN_TOAST,
        payload: toastStatus.createSuc,
        toastId: "ReviewSend-Send-Suc-GetSignatures",
      },
      { type: CLOSE_MODAL },
    ]);
  });

  it("should dispatch PUT_DRAFT_FAL when modifyDraft's putDraft api throws", async () => {
    createApi.putDraft.mockRejectedValue(new Error("network error"));
    const data = buildDraftData({ taskId: "task-1" });

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => buildDraftState() },
    );

    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "post_draft_to_create" },
      { type: PUT_DRAFT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonDraftError },
    ]);
  });
});
