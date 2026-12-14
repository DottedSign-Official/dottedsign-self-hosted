import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_TEMPLATE,
  PUT_TEMPLATE_SUC,
  PUT_TEMPLATE_FAL,
} from "../../../../constants/createTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";

// NOTE: putTemplate goes through the shared modifyDraft -> prepareDraftData

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({
  putTemplate: jest.fn(),
  getTemplate: jest.fn(),
}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, PUT_TEMPLATE);

const baseState = {
  pdf: { viewport: [{}], pdfRotates: [0] },
  license: { data: {} },
  publicForm: { isPublicForm: false },
  create: {
    templateId: "tmpl-1",
    fileName: "Template A",
    isOrder: false,
    stages: [
      {
        assigne: { role: "signer1" },
        id: "obj-1",
        type: "sign",
        page: 1,
        coords: [0, 0, 10, 10],
      },
    ],
    attachments: [],
    labels: ["label1"],
    ccInfos: [],
    files: [],
    isReplaceTemplate: false,
    fieldGroups: [],
    assignes: [
      {
        role: "signer1",
        action: "sign",
        stage_setting: { viewable_in_processing: true },
      },
    ],
  },
};

describe("Redux-saga create/putTemplate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should put the template and dispatch success actions when the re-check finds no error", async () => {
    createApi.putTemplate.mockResolvedValue({ data: {} });
    createApi.getTemplate.mockResolvedValue({ data: {} });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { templateCode: "code1" } },
      { getState: () => baseState },
    );

    expect(createApi.putTemplate).toHaveBeenCalledWith(
      expect.objectContaining({ templateId: "tmpl-1", has_order: 0 }),
    );
    expect(createApi.getTemplate).toHaveBeenCalledWith("tmpl-1");
    expect(dispatched).toEqual([
      { type: PUT_TEMPLATE_SUC },
      { type: CLOSE_MODAL },
      { type: OPEN_TOAST, payload: toastStatus.putTemplateSuc },
    ]);
  });

  it("should dispatch PUT_TEMPLATE_FAL when the re-check still reports an error", async () => {
    createApi.putTemplate.mockResolvedValue({ data: {} });
    createApi.getTemplate.mockResolvedValue({ error_code: 500 });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { templateCode: "code1" } },
      { getState: () => baseState },
    );

    expect(dispatched).toEqual([
      { type: PUT_TEMPLATE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.putTemplateFal },
    ]);
  });
});
