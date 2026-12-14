import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_PUBLIC_FORM,
  PUT_PUBLIC_FORM_SUC,
  PUT_PUBLIC_FORM_FAL,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";
import { buildDraftState, buildDraftData } from "./draftFixtures";

// NOTE: same dual-input shape as postPublicForm - state.create.assignes

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({ putPublicForm: jest.fn() }));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, PUT_PUBLIC_FORM);

const baseCreateState = {
  formId: "form-1",
  fileName: "Form A",
  description: "desc",
  stopByDeadline: false,
  stopByResponseCount: false,
  labels: ["l1"],
  assignes: [
    { signer_type: "normal_signer", email: "alice@test.com", name: "Alice" },
  ],
};

describe("Redux-saga create/putPublicForm", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should update the form and dispatch success actions on the happy path", async () => {
    createApi.putPublicForm.mockResolvedValue({ data: {} });
    const dataTrans = buildDraftData();

    const dispatched = await runWorkerSaga(
      worker,
      { data: { dataTrans, isPublish: true } },
      { getState: () => buildDraftState({ create: baseCreateState }) },
    );

    expect(createApi.putPublicForm).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "form-1",
        form_name: "Form A",
        status: "publish",
        tags: ["l1"],
      }),
    );
    expect(dispatched).toEqual([
      { type: PUT_PUBLIC_FORM_SUC },
      { type: OPEN_TOAST, payload: toastStatus.putPublicFormSuc },
    ]);
  });

  it("should dispatch PUT_PUBLIC_FORM_FAL when dataTrans has no assignes", async () => {
    const dataTrans = buildDraftData({ assignes: [] });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { dataTrans, isPublish: true } },
      { getState: () => buildDraftState({ create: baseCreateState }) },
    );

    expect(createApi.putPublicForm).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: PUT_PUBLIC_FORM_FAL },
      { type: OPEN_TOAST, payload: toastStatus.noAssigne },
    ]);
  });

  it("should dispatch PUT_PUBLIC_FORM_FAL and a toast when the api returns an error_code", async () => {
    createApi.putPublicForm.mockResolvedValue({ error_code: 500 });
    const dataTrans = buildDraftData();

    const dispatched = await runWorkerSaga(
      worker,
      { data: { dataTrans, isPublish: true } },
      { getState: () => buildDraftState({ create: baseCreateState }) },
    );

    expect(dispatched).toEqual([
      { type: PUT_PUBLIC_FORM_FAL },
      { type: OPEN_TOAST, payload: toastStatus.putPublicFormFal },
    ]);
  });
});
