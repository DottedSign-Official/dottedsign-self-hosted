import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_FRONT_DESK,
  POST_FRONT_DESK_SUC,
} from "../../../../constants/createTypes";
import { CLOSE_MODAL } from "../../../../constants/commonTypes";

// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, POST_FRONT_DESK);

describe("Redux-saga create/postFrontDesk", () => {
  it("should close the modal and dispatch POST_FRONT_DESK_SUC", async () => {
    const dispatched = await runWorkerSaga(worker, {});

    expect(dispatched).toEqual([
      { type: CLOSE_MODAL },
      { type: POST_FRONT_DESK_SUC },
    ]);
  });
});
