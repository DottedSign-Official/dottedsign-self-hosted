import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { GET_OVERALL, GET_TASKS } from "../../../../constants/signTypes";

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_OVERALL);

describe("Redux-saga sign/getOverall", () => {
  it("should dispatch GET_TASKS", async () => {
    const dispatched = await runWorkerSaga(worker, {});

    expect(dispatched).toEqual([{ type: GET_TASKS }]);
  });
});
