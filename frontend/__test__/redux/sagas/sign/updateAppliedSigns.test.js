import eventListeners from "../../../../redux/sagas/sign";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  UPDATE_APPLIED_SIGNS,
  UPDATE_APPLIED_SIGNS_SUC,
  UPDATE_APPLIED_SIGNS_FAL,
} from "../../../../constants/signTypes";

jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../redux/sagas/create", () => ({}));
jest.mock("../../../../apis/others", () => ({}));

const worker = getWorker(eventListeners, UPDATE_APPLIED_SIGNS);

describe("Redux-saga sign/updateAppliedSigns", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should not dispatch anything when signObj is missing", async () => {
    const getState = () => ({ sign: { taskBlocks: [], appliedSigns: [] } });

    const dispatched = await runWorkerSaga(
      worker,
      { data: { stageid: "st1", blockid: "b1" } },
      { getState },
    );

    expect(dispatched).toEqual([]);
  });

  it("should dispatch UPDATE_APPLIED_SIGNS_FAL when the block cannot be located", async () => {
    const getState = () => ({ sign: { taskBlocks: [], appliedSigns: [] } });

    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          stageid: "st1",
          blockid: "b1",
          signObj: { category: "signature" },
        },
      },
      { getState },
    );

    expect(dispatched).toEqual([{ type: UPDATE_APPLIED_SIGNS_FAL }]);
  });

  it("should append the new sign on the happy path", async () => {
    const getState = () => ({
      sign: {
        taskBlocks: [
          {
            stageId: "st1",
            blocks: [{ id: "b1", field_group_object_id: undefined }],
          },
        ],
        appliedSigns: [],
      },
    });

    const dispatched = await runWorkerSaga(
      worker,
      {
        data: {
          stageid: "st1",
          blockid: "b1",
          options: { color: "black" },
          signObj: { category: "signature", raw: "sign-raw" },
        },
      },
      { getState },
    );

    expect(dispatched).toEqual([
      {
        type: UPDATE_APPLIED_SIGNS_SUC,
        payload: [
          {
            stageid: "st1",
            blockid: "b1",
            field_group_object_id: undefined,
            changed: true,
            obj: { category: "signature", raw: "sign-raw" },
            options: { color: "black" },
          },
        ],
      },
    ]);
  });
});
