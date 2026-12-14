import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_SAVE_AS_TEMPLATE,
  POST_SAVE_AS_TEMPLATE_SUC,
  POST_SAVE_AS_TEMPLATE_FAL,
} from "../../../../constants/signTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ postSaveAsTemplate: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, POST_SAVE_AS_TEMPLATE);

describe("Redux-saga sign/postSaveAsTemplate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions on the happy path", async () => {
    signApi.postSaveAsTemplate.mockResolvedValue({ data: { id: "tpl1" } });

    const dispatched = await runWorkerSaga(worker, { payload: { name: "n" } });

    expect(dispatched).toEqual([
      { type: POST_SAVE_AS_TEMPLATE_SUC },
      { type: OPEN_TOAST, payload: toastStatus.saveAsTemplateSuc },
      { type: CLOSE_MODAL },
    ]);
  });

  it("should dispatch saveAsTemplateFal toast when the api returns an error_code", async () => {
    signApi.postSaveAsTemplate.mockResolvedValue({ error_code: 400001 });

    const dispatched = await runWorkerSaga(worker, { payload: { name: "n" } });

    expect(dispatched).toEqual([
      { type: POST_SAVE_AS_TEMPLATE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.saveAsTemplateFal },
    ]);
  });

  it("should dispatch saveAsTemplateFal toast when the api throws", async () => {
    signApi.postSaveAsTemplate.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, { payload: { name: "n" } });

    expect(dispatched).toEqual([
      { type: POST_SAVE_AS_TEMPLATE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.saveAsTemplateFal },
    ]);
  });
});
