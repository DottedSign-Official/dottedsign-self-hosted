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
import Cookie from "js-cookie";
import getAPIHost from "../../../../helpers/getAPIHost";
import * as socketActions from "../../../../constants/socketTypes";
import eventListeners from "../../../../redux/sagas/socket";
import { getWorker, runWorkerSaga } from "../testUtils";
const worker = getWorker(
  eventListeners,
  socketActions.INITIALIZE_WEB_SOCKETS_CHANNEL,
);
describe("Redux-saga socket/initializeWebSocketsChannel", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should not dispatch anything and exit early when there is no code, form_token, or access token", async () => {
    Cookie.get.mockReturnValue(undefined);
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        channelType: "task",
        uid: "uid-1",
      },
    });
    expect(dispatched).toEqual([]);
  });
  it("should catch errors thrown while building the socket URL instead of propagating them", async () => {
    Cookie.get.mockReturnValue("access-token-1");
    getAPIHost.mockReturnValue("not-a-valid-url");
    const consoleErrorSpy = jest
      .spyOn(console, "error")
      .mockImplementation(() => {});
    const dispatched = await runWorkerSaga(worker, {
      payload: {
        channelType: "task",
        uid: "uid-1",
      },
    });
    expect(dispatched).toEqual([]);
    expect(consoleErrorSpy).toHaveBeenCalled();
    consoleErrorSpy.mockRestore();
  });
});
