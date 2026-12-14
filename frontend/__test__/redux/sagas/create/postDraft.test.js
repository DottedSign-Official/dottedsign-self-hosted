import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_DRAFT,
  POST_DRAFT_SUC,
  POST_DRAFT_FAL,
  SET_CREATE_TYPE,
} from "../../../../constants/createTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import { GET_CONTACTS } from "../../../../constants/memberTypes";
import { SET_FOCUS } from "../../../../constants/signTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import { buildDraftState, buildDraftData } from "./draftFixtures";

// NOTE: postDraft goes through the shared helper createDraft -> prepareDraftData,

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({
  postDraft: jest.fn(),
}));
// NOTE: redux/sagas/create.js unconditionally imports apis/sign and

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
// NOTE: getPdfCoord does real coordinate math against a pdf viewport shape;

jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, POST_DRAFT);

describe("Redux-saga create/postDraft", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create the draft and dispatch success actions on the happy path", async () => {
    createApi.postDraft.mockResolvedValue({ data: { task_id: "task-123" } });
    const data = buildDraftData();

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => buildDraftState() },
    );

    expect(createApi.postDraft).toHaveBeenCalledWith(
      expect.objectContaining({
        has_order: 0,
        stages: [
          expect.objectContaining({
            email: "alice@test.com",
            pdf_object_info: ["obj-1"],
          }),
        ],
      }),
    );
    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "post_draft" },
      { type: GET_CONTACTS },
      { type: OPEN_TOAST, payload: toastStatus.draftSuc },
      { type: CLOSE_MODAL },
      { type: SET_FOCUS, payload: "draft" },
      { type: POST_DRAFT_SUC },
    ]);
  });

  it("should dispatch POST_DRAFT_FAL when postDraft api throws", async () => {
    createApi.postDraft.mockRejectedValue(new Error("network error"));
    const data = buildDraftData();

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => buildDraftState() },
    );

    // NOTE: createDraft's own catch handles the rejection (POST_DRAFT_FAL +

    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "post_draft" },
      { type: POST_DRAFT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonDraftError },
      { type: POST_DRAFT_FAL },
    ]);
  });
});
