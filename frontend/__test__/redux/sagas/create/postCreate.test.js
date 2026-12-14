import eventListeners from "../../../../redux/sagas/create";
import { getWorker, respondTo, runWorkerSaga } from "../testUtils";
import {
  POST_CREATE,
  POST_CREATE_SUC,
  POST_CREATE_FAL,
  POST_DRAFT_FAL,
  SET_CREATE_TYPE,
} from "../../../../constants/createTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  CLOSE_TOAST,
} from "../../../../constants/commonTypes";
import { GET_CONTACTS } from "../../../../constants/memberTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import { buildDraftState, buildDraftData } from "./draftFixtures";

// NOTE: postCreate -> createDraft -> prepareDraftData run for real.

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../redux/sagas/socket", () => ({
  genStateChange: jest.fn(() => ({ status: "done" })),
}));
jest.mock("../../../../apis/create", () => ({
  postDraft: jest.fn(),
  postDraftStart: jest.fn(),
}));
// NOTE: redux/sagas/create.js unconditionally imports apis/sign at

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, POST_CREATE);

describe("Redux-saga create/postCreate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create the draft, start it and dispatch success actions on the happy path", async () => {
    createApi.postDraft.mockResolvedValue({ data: { task_id: "task-999" } });
    createApi.postDraftStart.mockResolvedValue({});
    const data = buildDraftData();

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      {
        getState: () => buildDraftState(),
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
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
    expect(createApi.postDraftStart).toHaveBeenCalledWith({
      sign_task_id: "task-999",
      src: undefined,
    });
    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "post_create" },
      { type: GET_CONTACTS },
      { type: POST_CREATE_SUC },
      { type: CLOSE_MODAL },
      {
        type: OPEN_TOAST,
        payload: toastStatus.createSuc,
        toastId: "ReviewSend-Send-Suc-GetSignatures",
      },
    ]);
  });

  it("should dispatch POST_DRAFT_FAL then POST_CREATE_FAL when there are no assignes", async () => {
    const data = buildDraftData({ assignes: [], stages: [] });

    const dispatched = await runWorkerSaga(
      worker,
      { data },
      { getState: () => buildDraftState() },
    );

    expect(createApi.postDraft).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: SET_CREATE_TYPE, payload: "post_create" },
      { type: POST_DRAFT_FAL },
      { type: OPEN_TOAST, payload: toastStatus.noAssigne },
      { type: POST_CREATE_FAL },
    ]);
  });
});
