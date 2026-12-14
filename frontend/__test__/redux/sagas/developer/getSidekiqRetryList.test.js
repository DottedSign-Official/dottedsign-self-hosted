import eventListeners from "../../../../redux/sagas/developer";
import { getWorker, runWorkerSaga } from "../testUtils";
import * as developerApi from "../../../../apis/developer";
import {
  GET_SIDEKIQ_RETRY_LIST,
  GET_SIDEKIQ_RETRY_LIST_SUC,
  GET_SIDEKIQ_RETRY_LIST_FAL,
} from "../../../../constants/developerTypes";
jest.mock("../../../../apis/developer", () => ({
  getSidekiqRetryList: jest.fn(),
}));
describe("Redux-saga developer/getSidekiqRetryList", () => {
  const worker = getWorker(eventListeners, GET_SIDEKIQ_RETRY_LIST);
  beforeEach(() => {
    developerApi.getSidekiqRetryList.mockClear();
  });
  it("should call getSidekiqRetryList api.", async () => {
    developerApi.getSidekiqRetryList.mockResolvedValue({
      data: [],
    });
    await runWorkerSaga(worker, {});
    expect(developerApi.getSidekiqRetryList).toHaveBeenCalled();
  });
  it("should dispatch GET_SIDEKIQ_RETRY_LIST_SUC with data when api succeeds.", async () => {
    developerApi.getSidekiqRetryList.mockResolvedValue({
      data: [
        {
          id: 1,
        },
      ],
    });
    const dispatched = await runWorkerSaga(worker, {});
    expect(dispatched).toEqual([
      {
        type: GET_SIDEKIQ_RETRY_LIST_SUC,
        payload: {
          sidekiqRetryList: [
            {
              id: 1,
            },
          ],
        },
      },
    ]);
  });
  it("should dispatch GET_SIDEKIQ_RETRY_LIST_FAL when api returns error_code.", async () => {
    developerApi.getSidekiqRetryList.mockResolvedValue({
      error_code: 400001,
    });
    const dispatched = await runWorkerSaga(worker, {});
    expect(dispatched).toEqual([
      {
        type: GET_SIDEKIQ_RETRY_LIST_FAL,
      },
    ]);
  });
  it("should not dispatch when api throws.", async () => {
    developerApi.getSidekiqRetryList.mockRejectedValue(new Error("boom"));
    const dispatched = await runWorkerSaga(worker, {});
    expect(dispatched).toEqual([]);
  });
});
