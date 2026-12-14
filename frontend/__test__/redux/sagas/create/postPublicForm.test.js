import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_PUBLIC_FORM,
  POST_PUBLIC_FORM_SUC,
  POST_PUBLIC_FORM_FAL,
  RESET_CREATE,
} from "../../../../constants/createTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import { buildDraftState, buildDraftData } from "./draftFixtures";

// NOTE: postPublicForm validates against state.create.assignes (a plain

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({ postPublicForm: jest.fn() }));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, POST_PUBLIC_FORM);

const baseCreateState = {
  isOrder: true,
  fileName: "Form A",
  description: "desc",
  stopByDeadline: false,
  stopByResponseCount: false,
  labels: ["l1"],
  assignes: [
    { signer_type: "normal_signer", email: "alice@test.com", name: "Alice" },
  ],
};

describe("Redux-saga create/postPublicForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should publish the form and dispatch success actions on the happy path", async () => {
    createApi.postPublicForm.mockResolvedValue({
      data: { form_info: { upload_link: "upload-link" } },
    });
    const dataTrans = buildDraftData();

    const dispatched = await runWorkerSaga(
      worker,
      { data: { dataTrans, isPublish: true } },
      { getState: () => buildDraftState({ create: baseCreateState }) },
    );

    expect(createApi.postPublicForm).toHaveBeenCalledWith(
      expect.objectContaining({
        form_name: "Form A",
        status: "publish",
        tags: ["l1"],
      }),
    );
    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postPublicFormSuc },
      { type: POST_PUBLIC_FORM_SUC },
      { type: CLOSE_MODAL },
      { type: RESET_CREATE },
    ]);
  });

  it("should dispatch POST_PUBLIC_FORM_FAL when the create state has no template selected (isOrder false)", async () => {
    const dataTrans = buildDraftData();

    const dispatched = await runWorkerSaga(
      worker,
      { data: { dataTrans, isPublish: true } },
      {
        getState: () =>
          buildDraftState({ create: { ...baseCreateState, isOrder: false } }),
      },
    );

    expect(createApi.postPublicForm).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: POST_PUBLIC_FORM_FAL },
      { type: OPEN_TOAST, payload: toastStatus.publicFormTemplateError },
    ]);
  });

  it("should dispatch POST_PUBLIC_FORM_FAL when dataTrans has no assignes", async () => {
    const dataTrans = buildDraftData({ assignes: [] });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { dataTrans, isPublish: true } },
      { getState: () => buildDraftState({ create: baseCreateState }) },
    );

    expect(createApi.postPublicForm).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: POST_PUBLIC_FORM_FAL },
      { type: OPEN_TOAST, payload: toastStatus.noAssigne },
    ]);
  });
});
