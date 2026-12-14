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
import Router from "next/router";
import * as socketActions from "../../../../constants/socketTypes";
import socketEvents from "../../../../constants/socketEvents";
import eventListeners from "../../../../redux/sagas/socket";
import { getWorker, runWorkerSaga } from "../testUtils";
const msgEventWorker = getWorker(eventListeners, socketActions.ON_MSG_EVENT);
const runMsgEvent = (payload, state) =>
  runWorkerSaga(msgEventWorker, payload, { getState: () => state });
describe("Redux-saga socket/getTaskStatusChanged", () => {
  afterEach(() => {
    Router.pathname = "";
  });
  it("should do nothing when current pathname is not an assign-fields working page", async () => {
    Router.pathname = "/dashboard";
    const dispatched = await runMsgEvent(
      {
        data: {
          event: socketEvents.task_status_change,
        },
      },
      {
        create: {
          createType: undefined,
        },
      },
    );
    expect(dispatched).toEqual([]);
  });
  it("should put SET_SOCKET_STATUS_COMPLETE with taskStatusChanged when on create-task assign-fields page", async () => {
    Router.pathname = "/create-task/assign-fields";
    const dispatched = await runMsgEvent(
      {
        data: {
          event: socketEvents.task_status_change,
        },
      },
      {
        create: {
          createType: undefined,
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: socketActions.SET_SOCKET_STATUS_COMPLETE,
        payload: "taskStatusChanged",
      },
    ]);
  });
  it("should put SET_SOCKET_STATUS_COMPLETE with taskStatusChanged when on create-envelope assign-fields page for envelope_status_change event", async () => {
    Router.pathname = "/create-envelope/assign-fields";
    const dispatched = await runMsgEvent(
      {
        data: {
          event: socketEvents.envelope_status_change,
        },
      },
      {
        create: {
          createType: undefined,
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: socketActions.SET_SOCKET_STATUS_COMPLETE,
        payload: "taskStatusChanged",
      },
    ]);
  });
  it("should put SET_SOCKET_STATUS_COMPLETE with taskStatusChanged when on sign-and-send assign-fields page", async () => {
    Router.pathname = "/sign-and-send/assign-fields";
    const dispatched = await runMsgEvent(
      {
        data: {
          event: socketEvents.task_status_change,
        },
      },
      {
        create: {
          createType: undefined,
        },
      },
    );
    expect(dispatched).toEqual([
      {
        type: socketActions.SET_SOCKET_STATUS_COMPLETE,
        payload: "taskStatusChanged",
      },
    ]);
  });
});
