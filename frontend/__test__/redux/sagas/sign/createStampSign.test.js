import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { CREATE_STAMP_SIGN } from "../../../../constants/signTypes";
import { OPEN_MODAL } from "../../../../constants/commonTypes";
import { MODAL_TYPE } from "../../../../constants/constants";

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, CREATE_STAMP_SIGN);

describe("Redux-saga sign/createStampSign", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should open the stampCreator modal", async () => {
    const dispatched = await runWorkerSaga(worker, {});

    expect(dispatched).toHaveLength(1);
    expect(dispatched[0].type).toBe(OPEN_MODAL);
    expect(dispatched[0].payload.modalType).toBe(MODAL_TYPE.stampCreator);
  });
});
