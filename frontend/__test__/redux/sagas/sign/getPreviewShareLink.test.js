import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import { GET_PREVIEW_SHARE_LINK } from "../../../../constants/signTypes";
import { OPEN_MODAL, OPEN_TOAST } from "../../../../constants/commonTypes";
import { MODAL_TYPE } from "../../../../constants/constants";
import * as signApi from "../../../../apis/sign";

jest.mock("../../../../apis/sign", () => ({ getPreviewShareLink: jest.fn() }));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, GET_PREVIEW_SHARE_LINK);

describe("Redux-saga sign/getPreviewShareLink", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should open the previewShareLink modal with a language-prefixed link on the happy path", async () => {
    signApi.getPreviewShareLink.mockResolvedValue({
      data: { share_link: "https://example.com/p/abc" },
    });

    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1", envelopeId: null, language: "en" },
    });

    expect(dispatched).toEqual([
      {
        type: OPEN_MODAL,
        payload: {
          modalType: MODAL_TYPE.previewShareLink,
          modalData: {
            previewShareLink: "https://example.com/en/p/abc",
          },
        },
      },
    ]);
  });

  it("should toast a warning when the api returns no data", async () => {
    signApi.getPreviewShareLink.mockResolvedValue({});

    const dispatched = await runWorkerSaga(worker, {
      data: { taskId: "t1", envelopeId: null, language: "en" },
    });

    expect(dispatched).toEqual([
      {
        type: OPEN_TOAST,
        data: { text: "preview_share_link_fal", isWarning: true },
      },
    ]);
  });
});
