import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_DRAFT,
  PUT_DRAFT_SUC,
  PUT_DRAFT_FAL,
  SET_CREATE_TYPE,
} from "../../../../constants/createTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import { SET_FOCUS } from "../../../../constants/signTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import * as signApi from "../../../../apis/sign";
import { buildDraftState, buildDraftData } from "./draftFixtures";

// NOTE: putDraft -> modifyDraft -> prepareDraftData run for real (shared

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({
  putDraft: jest.fn(),
}));
jest.mock("../../../../apis/sign", () => ({
  getSignTask: jest.fn(),
}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));
// NOTE: redux/sagas/create.js unconditionally imports redux/sagas/socket at

jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, PUT_DRAFT);

describe("Redux-saga create/putDraft", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should put the draft and dispatch success actions when the task is xfdf ready", async () => {
    createApi.putDraft.mockResolvedValue({ data: {} });
    signApi.getSignTask.mockResolvedValue({ data: { xfdf_ready: true } });
    const data = buildDraftData({ taskId: "task-1" });

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => buildDraftState() },
    );

    expect(createApi.putDraft).toHaveBeenCalledWith(
      expect.objectContaining({ taskId: "task-1", has_order: 0 }),
    );
    expect(signApi.getSignTask).toHaveBeenCalledWith({ taskId: "task-1" });
    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "put_draft" },
      { type: OPEN_TOAST, payload: toastStatus.putDraftSuc },
      { type: CLOSE_MODAL },
      { type: SET_FOCUS, payload: "draft" },
      { type: PUT_DRAFT_SUC },
    ]);
  });

  it("should dispatch PUT_DRAFT_FAL when the task is not xfdf ready yet", async () => {
    createApi.putDraft.mockResolvedValue({ data: {} });
    signApi.getSignTask.mockResolvedValue({ data: { xfdf_ready: false } });
    const data = buildDraftData({ taskId: "task-1" });

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => buildDraftState() },
    );

    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "put_draft" },
      { type: PUT_DRAFT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonDraftError },
    ]);
  });
});
