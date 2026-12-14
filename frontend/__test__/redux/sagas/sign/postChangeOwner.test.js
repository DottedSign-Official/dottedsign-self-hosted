import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_CHANGE_OWNER,
  POST_CHANGE_OWNER_SUC,
  POST_CHANGE_OWNER_FAL,
  GET_TASKS,
} from "../../../../constants/signTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ postChangeOwner: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));
jest.mock("next/router", () => ({ push: jest.fn() }));

const worker = getWorker(eventListeners, POST_CHANGE_OWNER);

describe("Redux-saga sign/postChangeOwner", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch success actions and redirect to /tasks on the happy path", async () => {
    signApi.postChangeOwner.mockResolvedValue({ data: true });
    const { push } = require("next/router");

    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1", email: "a@b.com" },
    });

    expect(dispatched).toEqual([
      { type: POST_CHANGE_OWNER_SUC },
      { type: OPEN_TOAST, payload: toastStatus.postChangeOwnerSuc },
      { type: CLOSE_MODAL },
      { type: GET_TASKS },
    ]);
    expect(push).toHaveBeenCalledWith("/tasks");
  });

  it("should dispatch postChangeOwnerFal toast when the api returns no data", async () => {
    signApi.postChangeOwner.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1", email: "a@b.com" },
    });

    expect(dispatched).toEqual([
      { type: POST_CHANGE_OWNER_FAL },
      { type: OPEN_TOAST, payload: toastStatus.postChangeOwnerFal },
    ]);
  });

  it("should dispatch commonError toast when the api throws", async () => {
    signApi.postChangeOwner.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1", email: "a@b.com" },
    });

    expect(dispatched).toEqual([
      { type: POST_CHANGE_OWNER_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
