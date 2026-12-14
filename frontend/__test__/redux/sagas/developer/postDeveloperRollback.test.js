import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import { POST_DEVELOPER_ROLLBACK } from "../../../../constants/developerTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import { GET_TASKS_SEARCH_DEVELOPER } from "../../../../constants/searchTypes";
import toastStatus from "../../../../constants/toast";
jest.mock("../../../../apis/developer", () => ({
  postDeveloperRollback: jest.fn(),
}));
describe("Redux-saga developer/postDeveloperRollback", () => {
  const worker = getWorker(eventListeners, POST_DEVELOPER_ROLLBACK);
  beforeEach(() => {
    developerApi.postDeveloperRollback.mockClear();
  });
  it("should call postDeveloperRollback api with payload.", async () => {
    developerApi.postDeveloperRollback.mockResolvedValue({});
    const payload = {
      sign_task_id: "task-1",
    };
    await runWorkerSaga(worker, {
      payload,
    });
    expect(developerApi.postDeveloperRollback).toHaveBeenCalledWith(payload);
  });
  it("should dispatch success toast and trigger developer task search when api succeeds.", async () => {
    developerApi.postDeveloperRollback.mockResolvedValue({});
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        sign_task_id: "task-1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.postReissueTaskSuc,
      },
      {
        type: GET_TASKS_SEARCH_DEVELOPER,
        payload: {
          page: 1,
        },
      },
    ]);
  });
  it("should dispatch failure toast when api returns error_code.", async () => {
    developerApi.postDeveloperRollback.mockResolvedValue({
      error_code: 400001,
    });
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        sign_task_id: "task-1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.postReissueTaskFal,
      },
    ]);
  });
  it("should dispatch common error toast when api throws.", async () => {
    developerApi.postDeveloperRollback.mockRejectedValue(new Error("boom"));
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        sign_task_id: "task-1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
});
