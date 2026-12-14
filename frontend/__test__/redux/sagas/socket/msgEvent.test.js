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
import { PANEL_STAGE } from "../../../../constants/signPanelTypes";
import * as signActions from "../../../../constants/signTypes";
import socketEvents from "../../../../constants/socketEvents";
import { setPanelState } from "../../../../redux/actions/signPanel";
import { getSigns } from "../../../../redux/actions/sign";
import eventListeners from "../../../../redux/sagas/socket";
import { getWorker, runWorkerSaga } from "../testUtils";
const worker = getWorker(eventListeners, socketActions.ON_MSG_EVENT);
describe("Redux-saga socket/msgEvent", () => {
  it("should put SET_SOCKET_STATUS_COMPLETE with chtApplied on cht_applied event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.cht_applied,
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.SET_SOCKET_STATUS_COMPLETE,
        payload: "chtApplied",
      },
    ]);
  });
  it("should put SET_SOCKET_STATUS_COMPLETE with chtVerified on cht_verified event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.cht_verified,
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.SET_SOCKET_STATUS_COMPLETE,
        payload: "chtVerified",
      },
    ]);
  });
  it("should put ON_CHT_VERIFY_FAL on cht_applied_fal event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.cht_applied_fal,
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.ON_CHT_VERIFY_FAL,
      },
    ]);
  });
  it("should put ON_CHT_VERIFY_FAL on cht_verify_fal event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.cht_verify_fal,
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.ON_CHT_VERIFY_FAL,
      },
    ]);
  });
  it("should put CLOSE_SOCKET on sign_panel_on_close event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.sign_panel_on_close,
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.CLOSE_SOCKET,
      },
    ]);
  });
  it("should set panel state to QRCODE_TIMEOUT on sign_panel_timeout event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.sign_panel_timeout,
      },
    });
    expect(dispatched).toEqual([setPanelState(PANEL_STAGE.QRCODE_TIMEOUT)]);
  });
  it("should set panel state to WAIT_REMOTE_SIGN on sign_panel_connected event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.sign_panel_connected,
      },
    });
    expect(dispatched).toEqual([setPanelState(PANEL_STAGE.WAIT_REMOTE_SIGN)]);
  });
  it("should set panel state to QRCODE on sign_panel_disconnected event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.sign_panel_disconnected,
      },
    });
    expect(dispatched).toEqual([setPanelState(PANEL_STAGE.QRCODE)]);
  });
  it("should set panel state to QRCODE on mobile_panel_socket_disconnected event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.mobile_panel_socket_disconnected,
      },
    });
    expect(dispatched).toEqual([setPanelState(PANEL_STAGE.QRCODE)]);
  });
  it("should save guest signature when sign_panel_sign_success event has remoteGuestSignature", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.sign_panel_sign_success,
        payload: {
          data: {
            remoteGuestSignature: "guest-sig",
          },
        },
      },
    });
    expect(dispatched).toEqual([
      setPanelState(PANEL_STAGE.SIGN_SUCCESS),
      {
        type: signActions.SAVE_SIGN_GUEST_SUC,
        payload: {
          guestSignature: "guest-sig",
        },
      },
    ]);
  });
  it("should fetch signature list when sign_panel_sign_success event has remoteSignatureId", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.sign_panel_sign_success,
        payload: {
          data: {
            remoteSignatureId: "sig-id",
          },
        },
      },
    });
    expect(dispatched).toEqual([
      setPanelState(PANEL_STAGE.SIGN_SUCCESS),
      getSigns({
        category: "signature",
      }),
    ]);
  });
  it("should only set panel state on sign_panel_sign_success event without guest signature or signature id", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.sign_panel_sign_success,
        payload: {
          data: {},
        },
      },
    });
    expect(dispatched).toEqual([setPanelState(PANEL_STAGE.SIGN_SUCCESS)]);
  });
  it("should put FILE_UPLOAD payload on file_uploaded event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: socketEvents.file_uploaded,
        payload: {
          payload: {
            code: "abc",
          },
        },
      },
    });
    expect(dispatched).toEqual([
      {
        type: socketActions.FILE_UPLOAD,
        payload: {
          code: "abc",
        },
      },
    ]);
  });
  it("should not dispatch any action for unrecognized event", async () => {
    const dispatched = await runWorkerSaga(worker, {
      data: {
        event: "unknown_event",
      },
    });
    expect(dispatched).toEqual([]);
  });
});
