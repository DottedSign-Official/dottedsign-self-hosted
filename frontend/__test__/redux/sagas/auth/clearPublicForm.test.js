import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, runWorkerSaga } from "../testUtils";
import { CLEAR_PUBLIC_FORM } from "../../../../constants/authTypes";
import { RESET_CREATE } from "../../../../constants/createTypes";
import { RESET_SIGN } from "../../../../constants/signTypes";
jest.mock("../../../../apis/auth", () => ({}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, CLEAR_PUBLIC_FORM);
describe("Redux-saga auth/clearPublicForm", () => {
  it("should dispatch reset actions for create and sign modules", async () => {
    const dispatched = await runWorkerSaga(worker);
    expect(dispatched).toEqual([
      {
        type: RESET_CREATE,
      },
      {
        type: RESET_SIGN,
      },
    ]);
  });
});
