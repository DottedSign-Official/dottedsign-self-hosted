import eventListeners from "../../../../redux/sagas/template";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_TEMPLATE_SHARE,
  PUT_TEMPLATE_SHARE_SUC,
  PUT_TEMPLATE_SHARE_FAL,
} from "../../../../constants/templateTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as templateApi from "../../../../apis/template";
jest.mock("../../../../apis/template", () => ({
  putTemplateShare: jest.fn(),
  getTemplates: jest.fn(),
}));
jest.mock("../../../../apis/create", () => ({}));
const worker = getWorker(eventListeners, PUT_TEMPLATE_SHARE);
describe("Redux-saga template/putTemplateShare", () => {
  let consoleLogSpy;
  beforeEach(() => {
    templateApi.putTemplateShare.mockClear();
    templateApi.getTemplates.mockClear();
    consoleLogSpy = jest.spyOn(console, "log").mockImplementation(() => {});
  });
  afterEach(() => {
    consoleLogSpy.mockRestore();
  });
  it("should call putTemplateShare api with payload", async () => {
    const payload = {
      templateId: "t1",
    };
    templateApi.putTemplateShare.mockImplementation(() => Promise.resolve({}));
    await runWorkerSaga(worker, {
      payload,
    });
    expect(templateApi.putTemplateShare).toHaveBeenCalledWith(payload);
  });
  it("should put PUT_TEMPLATE_SHARE_SUC and success toast when putTemplateShare succeeds", async () => {
    templateApi.putTemplateShare.mockImplementation(() => Promise.resolve({}));
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([
      {
        type: PUT_TEMPLATE_SHARE_SUC,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.putTemplateShareSuc,
      },
    ]);
  });
  it("should put PUT_TEMPLATE_SHARE_FAL and mapped error toast when response has error_code", async () => {
    templateApi.putTemplateShare.mockImplementation(() =>
      Promise.resolve({
        error_code: 403030,
      }),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([
      {
        type: PUT_TEMPLATE_SHARE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.templateAccessDenied,
      },
    ]);
  });
  it("should log error and stop when putTemplateShare api throws", async () => {
    templateApi.putTemplateShare.mockImplementation(() =>
      Promise.reject(new Error("boom")),
    );
    const dispatched = await runWorkerSaga(worker, {
      payload: {},
    });
    expect(dispatched).toEqual([]);
    expect(consoleLogSpy).toHaveBeenCalled();
  });
});
