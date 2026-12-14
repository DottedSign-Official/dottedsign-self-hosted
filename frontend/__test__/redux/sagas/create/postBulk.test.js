import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  POST_BULK,
  POST_BULK_SUC,
  POST_BULK_FAL,
} from "../../../../constants/createTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as createApi from "../../../../apis/create";

// NOTE: postBulk ends with `yield delay(4000)` before dispatching

jest.mock("redux-saga/effects", () => {
  const actual = jest.requireActual("redux-saga/effects");
  return { ...actual, delay: (_ms, val) => Promise.resolve(val) };
});
jest.mock("../../../../apis/create", () => ({
  postBulk: jest.fn(),
}));
// NOTE: redux/sagas/create.js unconditionally imports apis/sign and

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, POST_BULK);

const baseState = {
  create: {
    isBulk: true,
    templateId: 5,
    bulkList: [
      {
        "document.title": "Doc1",
        "custom.message": "hi",
        "signer1.name": "Alice",
        "signer1.email": "alice@test.com",
      },
    ],
    bulkError: null,
  },
  template: {
    templates: [{ template_id: 5, detail: [{ role: "role1" }] }],
  },
};

describe("Redux-saga create/postBulk", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should build tasks from the bulk list and dispatch success actions", async () => {
    createApi.postBulk.mockResolvedValue({});

    const dispatched = await runWorkerSaga(
      worker,
      {},
      {
        getState: () => baseState,
      },
    );

    expect(createApi.postBulk).toHaveBeenCalledWith({
      template_id: 5,
      tasks: [
        {
          file_name: "Doc1",
          message: "hi",
          stages: [{ role: "role1", name: "Alice", email: "alice@test.com" }],
        },
      ],
    });
    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.postBulkSuc },
      { type: POST_BULK_SUC },
    ]);
  });

  it("should dispatch POST_BULK_FAL when there is no matching bulk-enabled template", async () => {
    const dispatched = await runWorkerSaga(
      worker,
      {},
      {
        getState: () => ({
          create: { ...baseState.create, isBulk: false },
          template: baseState.template,
        }),
      },
    );

    expect(createApi.postBulk).not.toHaveBeenCalled();
    expect(dispatched).toEqual([
      { type: POST_BULK_FAL },
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
