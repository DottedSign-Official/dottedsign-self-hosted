import { renderHook, act } from "@testing-library/react";
import { mockReduxBeforeAll, mockRedux } from "../helpers/redux";
import {
  getCommandByType,
  getIdentifierByType,
  useMobilePanelBroadcastHook,
} from "../../helpers/socket";
import {
  SOCKET_COMMAND_SUBSCRIBE,
  SOCKET_COMMAND_MESSAGE,
  SOCKET_CHANNEL_TYPE_SIGN,
  SOCKET_CHANNEL_TYPE_MOBILE_PANEL,
} from "../../constants/socketTypes";
import socketEvents from "../../constants/socketEvents";

jest.mock("react-redux");

describe("getCommandByType", () => {
  it("should map known command types to their command string", () => {
    expect(getCommandByType(SOCKET_COMMAND_SUBSCRIBE)).toEqual({
      command: "subscribe",
    });
    expect(getCommandByType(SOCKET_COMMAND_MESSAGE)).toEqual({
      command: "message",
    });
  });

  it("should log an error and return an undefined command for an unknown type", () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    expect(getCommandByType("unknown")).toEqual({ command: undefined });
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});

describe("getIdentifierByType", () => {
  it("should build a JSON identifier for known channel types", () => {
    expect(getIdentifierByType(SOCKET_CHANNEL_TYPE_SIGN)).toEqual({
      identifier: JSON.stringify({ channel: "SignChannel" }),
    });
    expect(getIdentifierByType(SOCKET_CHANNEL_TYPE_MOBILE_PANEL)).toEqual({
      identifier: JSON.stringify({ channel: "MobilePanelChannel" }),
    });
  });

  it("should log an error for an unknown channel type", () => {
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    getIdentifierByType("unknown");
    expect(errorSpy).toHaveBeenCalled();
    errorSpy.mockRestore();
  });
});

describe("useMobilePanelBroadcastHook", () => {
  mockReduxBeforeAll();

  it("should initialize the socket on mount and broadcast a close event on unmount", () => {
    const dispatch = mockRedux({});
    const { unmount } = renderHook(() =>
      useMobilePanelBroadcastHook({ uid: "u1", code: "c1", form_token: "t1" }),
    );

    expect(dispatch).toHaveBeenCalledWith({
      type: "INITIALIZE_WEB_SOCKETS_CHANNEL",
      payload: {
        uid: "u1",
        code: "c1",
        form_token: "t1",
        channelType: SOCKET_CHANNEL_TYPE_MOBILE_PANEL,
      },
    });

    unmount();

    expect(dispatch).toHaveBeenCalledWith({
      type: "EMIT_BROADCAST_EVENT",
      data: { event: socketEvents.sign_panel_on_close },
    });
  });

  it("should broadcast timeout, connect, disconnect, and sign-success events", () => {
    const dispatch = mockRedux({});
    const { result } = renderHook(() =>
      useMobilePanelBroadcastHook({ uid: "u1", code: "c1", form_token: "t1" }),
    );

    act(() => result.current.broadcastTimeout());
    expect(dispatch).toHaveBeenCalledWith({
      type: "EMIT_BROADCAST_EVENT",
      data: { event: socketEvents.sign_panel_timeout },
    });

    act(() => result.current.broadcastMobileConnect());
    expect(dispatch).toHaveBeenCalledWith({
      type: "EMIT_BROADCAST_EVENT",
      data: { event: socketEvents.sign_panel_connected },
    });

    act(() => result.current.broadcastMobileDisconnect());
    expect(dispatch).toHaveBeenCalledWith({
      type: "EMIT_BROADCAST_EVENT",
      data: { event: socketEvents.sign_panel_disconnected },
    });

    act(() => result.current.broadcastMobileSignSuccess({ foo: "bar" }));
    expect(dispatch).toHaveBeenCalledWith({
      type: "EMIT_BROADCAST_EVENT",
      data: {
        event: socketEvents.sign_panel_sign_success,
        data: { foo: "bar" },
      },
    });
  });
});
