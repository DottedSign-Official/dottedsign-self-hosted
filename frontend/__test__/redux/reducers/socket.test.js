import socket from "../../../redux/reducers/socket";
import {
  UPDATE_SOCKET_CHANNEL_STATUS,
  SET_SOCKET_STATUS_COMPLETE,
  CLEAR_SOCKET_STATUS_COMPLETE,
  ON_CHT_VERIFY_FAL,
  CLEAR_CHT_RELATED,
  CLOSE_SOCKET,
  FILE_UPLOAD_COMPLETE,
  FILE_UPLOAD_RESET,
} from "../../../constants/socketTypes";

describe("socket reducer", () => {
  it("should return the initial state for unknown action", () => {
    const state = socket(undefined, { type: "@@INIT" });
    expect(state.isSocketConnected).toBe(false);
    expect(state.completedAttachments).toEqual([]);
    expect(state.failedAttachments).toEqual([]);
  });

  it("should set isSocketConnected from payload on UPDATE_SOCKET_CHANNEL_STATUS", () => {
    const state = socket(undefined, {
      type: UPDATE_SOCKET_CHANNEL_STATUS,
      payload: true,
    });
    expect(state.isSocketConnected).toBe(true);
  });

  it("should set the field named by payload to true on SET_SOCKET_STATUS_COMPLETE", () => {
    const state = socket(undefined, {
      type: SET_SOCKET_STATUS_COMPLETE,
      payload: "chtVerified",
    });
    expect(state.chtVerified).toBe(true);
  });

  it("should set the field named by payload to false on CLEAR_SOCKET_STATUS_COMPLETE", () => {
    const dirty = socket(undefined, {
      type: SET_SOCKET_STATUS_COMPLETE,
      payload: "chtVerified",
    });
    const state = socket(dirty, {
      type: CLEAR_SOCKET_STATUS_COMPLETE,
      payload: "chtVerified",
    });
    expect(state.chtVerified).toBe(false);
  });

  it("should set chtFal true on ON_CHT_VERIFY_FAL", () => {
    const state = socket(undefined, { type: ON_CHT_VERIFY_FAL });
    expect(state.chtFal).toBe(true);
  });

  it("should reset cht related fields on CLEAR_CHT_RELATED", () => {
    const dirty = socket(undefined, { type: ON_CHT_VERIFY_FAL });
    const state = socket(dirty, { type: CLEAR_CHT_RELATED });
    expect(state.chtApplied).toBe(false);
    expect(state.chtVerified).toBe(false);
    expect(state.chtFal).toBe(false);
  });

  it("should set isSocketConnected false on CLOSE_SOCKET", () => {
    const dirty = socket(undefined, {
      type: UPDATE_SOCKET_CHANNEL_STATUS,
      payload: true,
    });
    const state = socket(dirty, { type: CLOSE_SOCKET });
    expect(state.isSocketConnected).toBe(false);
  });

  it("should add a new label to completedAttachments on FILE_UPLOAD_COMPLETE success", () => {
    const state = socket(undefined, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "success" },
    });
    expect(state.completedAttachments).toEqual(["f1"]);
    expect(state.failedAttachments).toEqual([]);
  });

  it("should add a new label to failedAttachments on FILE_UPLOAD_COMPLETE failure", () => {
    const state = socket(undefined, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "fail" },
    });
    expect(state.failedAttachments).toEqual(["f1"]);
    expect(state.completedAttachments).toEqual([]);
  });

  it("should not duplicate an already-completed label on FILE_UPLOAD_COMPLETE", () => {
    const dirty = socket(undefined, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "success" },
    });
    const state = socket(dirty, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "success" },
    });
    expect(state.completedAttachments).toEqual(["f1"]);
  });

  it("should not duplicate an already-failed label on repeated FILE_UPLOAD_COMPLETE failure", () => {
    const dirty = socket(undefined, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "fail" },
    });
    const state = socket(dirty, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "fail" },
    });
    expect(state.failedAttachments).toEqual(["f1"]);
  });

  it("should not add an already-failed label to completedAttachments on later success", () => {
    const dirty = socket(undefined, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "fail" },
    });
    const state = socket(dirty, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "success" },
    });
    expect(state.completedAttachments).toEqual([]);
    expect(state.failedAttachments).toEqual(["f1"]);
  });

  it("should reset completedAttachments and failedAttachments on FILE_UPLOAD_RESET", () => {
    const dirty = socket(undefined, {
      type: FILE_UPLOAD_COMPLETE,
      payload: { file_label: "f1", status: "success" },
    });
    const state = socket(dirty, { type: FILE_UPLOAD_RESET });
    expect(state.completedAttachments).toEqual([]);
    expect(state.failedAttachments).toEqual([]);
  });
});
