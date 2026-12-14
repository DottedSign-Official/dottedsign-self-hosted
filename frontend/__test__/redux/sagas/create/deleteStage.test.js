import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  DELETE_STAGE,
  DELETE_STAGE_SUC,
} from "../../../../constants/createTypes";

// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, DELETE_STAGE);

describe("Redux-saga create/deleteStage", () => {
  it("should remove the stage matching the given id and dispatch the filtered list", async () => {
    const stages = [{ signid: 1 }, { signid: 2 }, { signid: 3 }];

    const dispatched = await runWorkerSaga(
      worker,
      { id: 2 },
      { getState: () => ({ create: { stages } }) },
    );

    expect(dispatched).toEqual([
      {
        type: DELETE_STAGE_SUC,
        payload: [{ signid: 1 }, { signid: 3 }],
      },
    ]);
  });
});
