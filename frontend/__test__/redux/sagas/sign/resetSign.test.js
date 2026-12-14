import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { RESET_SIGN } from "../../../../constants/signTypes";
import { RESET_PREVIEW } from "../../../../constants/previewTypes";
import { RESET_PDF } from "../../../../constants/pdfTypes";

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, RESET_SIGN);

describe("Redux-saga sign/resetSign", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should reset preview and pdf state", async () => {
    const dispatched = await runWorkerSaga(worker, {});

    expect(dispatched).toEqual([{ type: RESET_PREVIEW }, { type: RESET_PDF }]);
  });
});
