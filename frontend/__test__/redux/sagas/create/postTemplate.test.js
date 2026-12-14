import eventListeners from "../../../../redux/sagas/create";
import { getWorker, respondTo, runWorkerSaga } from "../testUtils";
import {
  POST_TEMPLATE,
  POST_TEMPLATE_SUC,
  POST_TEMPLATE_FAL,
} from "../../../../constants/createTypes";
import { GET_CONTACTS } from "../../../../constants/memberTypes";
import {
  OPEN_TOAST,
  CLOSE_MODAL,
  CLOSE_TOAST,
} from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";

// NOTE: postTemplate goes through the shared createDraft -> prepareDraftData

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({
  postTemplate: jest.fn(),
  getTemplate: jest.fn(),
}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));
jest.mock("../../../../helpers/coord2Styles", () => ({
  ...jest.requireActual("../../../../helpers/coord2Styles"),
  getPdfCoord: jest.fn(() => ({ mocked: true })),
}));

const worker = getWorker(eventListeners, POST_TEMPLATE);

const baseState = {
  pdf: { viewport: [{}], pdfRotates: [0] },
  license: { data: {} },
  publicForm: { isPublicForm: false },
  create: {
    files: [],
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
    fieldGroups: [],
    templateId: null,
    assignes: [
      {
        role: "signer1",
        action: "sign",
        stage_setting: { viewable_in_processing: true },
      },
    ],
  },
};

describe("Redux-saga create/postTemplate", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should create the template and dispatch success actions on the happy path", async () => {
    createApi.postTemplate.mockResolvedValue({
      data: { template_id: "tmpl-1" },
    });
    createApi.getTemplate.mockResolvedValue({ data: { code: "T-001" } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { templateCode: "code1" } },
      {
        getState: () => baseState,
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );

    expect(createApi.postTemplate).toHaveBeenCalledWith(
      expect.objectContaining({
        file_name: "Template A",
        has_order: 0,
        code: "code1",
        tags: ["label1"],
      }),
    );
    expect(createApi.getTemplate).toHaveBeenCalledWith("tmpl-1");
    expect(dispatched).toEqual([
      { type: GET_CONTACTS },
      { type: CLOSE_MODAL },
      { type: OPEN_TOAST, payload: toastStatus.postTemplateSuc },
      { type: POST_TEMPLATE_SUC },
    ]);
  });

  it("should dispatch POST_TEMPLATE_FAL and noAssigne toast when there are no assignes", async () => {
    const dispatched = await runWorkerSaga(
      worker,
      { data: { templateCode: "code1" } },
      {
        getState: () => ({
          ...baseState,
          create: { ...baseState.create, assignes: [] },
        }),
      },
    );

    expect(createApi.postTemplate).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: POST_TEMPLATE_FAL },
      { type: OPEN_TOAST, payload: toastStatus.noAssigne },
    ]);
  });
});
