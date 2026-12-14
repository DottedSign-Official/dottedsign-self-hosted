jest.mock("next/router", () => ({
  pathname: "",
}));
jest.mock("../../../../helpers/socket", () => ({
  getIdentifierByType: jest.fn(),
  getCommandByType: jest.fn(),
}));
jest.mock("../../../../helpers/getAPIHost", () =>
  jest.fn(() => "https://api.example.com"),
);
jest.mock("js-cookie", () => ({
  get: jest.fn(),
}));
jest.mock("query-string", () => ({
  stringify: jest.fn(() => ""),
}));
import * as socketActions from "../../../../constants/socketTypes";
import eventListeners from "../../../../redux/sagas/socket";
import { getWorker, runWorkerSaga } from "../testUtils";
const worker = getWorker(
  eventListeners,
  socketActions.UPDATE_UPLOAD_CHANNEL_STATUS,
);
describe("Redux-saga socket/updateUploadChannelStatus", () => {
  it("should put UPDATE_UPLOAD_CHANNEL_STATUS_SUC with code from data", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        code: "abc123",
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.UPDATE_UPLOAD_CHANNEL_STATUS_SUC,
        payload: {
          code: "abc123",
          form_token: undefined,
        },
      },
    ]);
  });
  it("should put UPDATE_UPLOAD_CHANNEL_STATUS_SUC with form_token from data", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        form_token: "token-1",
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.UPDATE_UPLOAD_CHANNEL_STATUS_SUC,
        payload: {
          code: undefined,
          form_token: "token-1",
        },
      },
    ]);
  });
});
