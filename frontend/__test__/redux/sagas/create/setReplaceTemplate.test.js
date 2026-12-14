import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  SET_REPLACETEMPLATE,
  SET_REPLACETEMPLATE_SUC,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import { getDocTotalPagesAndFileSize } from "../../../../helpers/others";

jest.mock("../../../../helpers/others", () => ({
  ...jest.requireActual("../../../../helpers/others"),
  getDocTotalPagesAndFileSize: jest.fn(),
}));
// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, SET_REPLACETEMPLATE);

describe("Redux-saga create/setReplaceTemplate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should compute the replaced file url and dispatch success actions", async () => {
    const tmpFiles = [{ name: "new.pdf" }];
    getDocTotalPagesAndFileSize.mockResolvedValue({ fileUrl: "blob:url" });

    const dispatched = await runWorkerSaga(
      worker,
      {},
      { getState: () => ({ create: { tmpFiles } }) },
    );

    expect(getDocTotalPagesAndFileSize).toHaveBeenCalledWith(tmpFiles[0]);
    expect(dispatched).toEqual([
      {
        type: SET_REPLACETEMPLATE_SUC,
        payload: { fileUrl: "blob:url", tmpFiles },
      },
      { type: OPEN_TOAST, payload: toastStatus.templateReplaceFileInfoSuc },
    ]);
  });

  it("should do nothing when there are no tmpFiles", async () => {
    const dispatched = await runWorkerSaga(
      worker,
      {},
      { getState: () => ({ create: { tmpFiles: [] } }) },
    );

    expect(getDocTotalPagesAndFileSize).not.toHaveBeenCalled();
    expect(dispatched).toEqual([]);
  });
});
