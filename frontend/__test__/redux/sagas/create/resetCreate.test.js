import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import { RESET_CREATE } from "../../../../constants/createTypes";
import { RESET_PDF } from "../../../../constants/pdfTypes";
import { RESET_PREVIEW } from "../../../../constants/previewTypes";

// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, RESET_CREATE);

describe("Redux-saga create/resetCreate", () => {
  it("should reset the pdf and preview state", async () => {
    const dispatched = await runWorkerSaga(worker, {});

    expect(dispatched).toEqual([{ type: RESET_PDF }, { type: RESET_PREVIEW }]);
  });
});
