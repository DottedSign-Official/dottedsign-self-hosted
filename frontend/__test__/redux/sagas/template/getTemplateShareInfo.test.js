import eventListeners from "../../../../redux/sagas/template";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  GET_TEMPLATE_SHARE_INFO,
  GET_TEMPLATE_SHARE_INFO_SUC,
  GET_TEMPLATE_SHARE_INFO_FAL,
} from "../../../../constants/templateTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  getTemplateShareInfo: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, GET_TEMPLATE_SHARE_INFO);
const runGetTemplateShareInfoSaga = async (payload, apiResponse) => {
  templateApi.getTemplateShareInfo.mockImplementation(() =>
    Promise.resolve(apiResponse),
  );
  return runWorkerSaga(worker, {
    payload,
  });
};
describe("Redux-saga template/getTemplateShareInfo", () => {
  beforeEach(() => {
    templateApi.getTemplateShareInfo.mockClear();
  });
  it("should call getTemplateShareInfo api with templateId", async () => {
    await runGetTemplateShareInfoSaga(
      {
        templateId: "t1",
      },
      {
        data: {},
      },
    );
    expect(templateApi.getTemplateShareInfo).toHaveBeenCalledWith({
      templateId: "t1",
    });
  });
  it("should put GET_TEMPLATE_SHARE_INFO_FAL and GET_TEMPLATE_SHARE_INFO_SUC when response has group_share", async () => {
    const groupShare = {
      group: "g1",
    };
    const dispatched = await runGetTemplateShareInfoSaga(
      {
        templateId: "t1",
      },
      {
        data: {
          group_share: groupShare,
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATE_SHARE_INFO_FAL,
      },
      {
        type: GET_TEMPLATE_SHARE_INFO_SUC,
        payload: groupShare,
      },
    ]);
  });
  it("should put GET_TEMPLATE_SHARE_INFO_FAL and mapped error toast when response has error_code", async () => {
    const dispatched = await runGetTemplateShareInfoSaga(
      {
        templateId: "t1",
      },
      {
        error_code: 404035,
      },
    );
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATE_SHARE_INFO_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.templateNotFound,
      },
    ]);
  });
  it("should put GET_TEMPLATE_SHARE_INFO_FAL and commonError toast when response is unrecognized", async () => {
    const dispatched = await runGetTemplateShareInfoSaga(
      {
        templateId: "t1",
      },
      {},
    );
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATE_SHARE_INFO_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
  it("should put GET_TEMPLATE_SHARE_INFO_FAL and commonError toast when api throws", async () => {
    templateApi.getTemplateShareInfo.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        templateId: "t1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: GET_TEMPLATE_SHARE_INFO_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.commonError,
      },
    ]);
  });
});
