import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_SIGNS,
  GET_SIGNS_SUC,
  GET_SIGNS_FAL,
  SET_SIGNS,
} from "../../../../constants/signTypes";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getSigns: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_SIGNS);

describe("Redux-saga sign/getSigns", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should dispatch GET_SIGNS_SUC and SET_SIGNS on the happy path", async () => {
    signApi.getSigns.mockResolvedValue({ data: [{ id: 1 }] });

    const dispatched = await runWorkerSaga(worker, {
      data: { category: "signature" },
    });

    expect(signApi.getSigns).toHaveBeenCalledWith({ category: "signature" });
    expect(dispatched).toEqual([
      { type: GET_SIGNS_SUC },
      {
        type: SET_SIGNS,
        payload: { signs: [{ id: 1 }], category: "signature" },
      },
    ]);
  });

  it("should dispatch GET_SIGNS_FAL when the api throws", async () => {
    signApi.getSigns.mockRejectedValue(new Error("network error"));

    const dispatched = await runWorkerSaga(worker, {
      data: { category: "signature" },
    });

    expect(dispatched).toEqual([{ type: GET_SIGNS_FAL }]);
  });
});
