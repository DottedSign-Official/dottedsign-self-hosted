import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, runWorkerSaga } from "../testUtils";
import { CLEAR_FRONT_DESK } from "../../../../constants/authTypes";
import { RESET_PREVIEW } from "../../../../constants/previewTypes";
import { RESET_CREATE } from "../../../../constants/createTypes";
import { RESET_SIGN } from "../../../../constants/signTypes";
jest.mock("../../../../apis/auth", () => ({}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, CLEAR_FRONT_DESK);
describe("Redux-saga auth/clearFrontDesk", () => {
  it("should dispatch reset actions for preview, create and sign modules", async () => {
    const dispatched = await runWorkerSaga(worker);
    expect(dispatched).toEqual([
      {
        type: RESET_PREVIEW,
      },
      {
        type: RESET_CREATE,
      },
      {
        type: RESET_SIGN,
      },
    ]);
  });
});
