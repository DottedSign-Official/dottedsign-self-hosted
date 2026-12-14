import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, respondTo, runWorkerSaga } from "../testUtils";
import {
  SET_USER,
  PUT_USER,
  PUT_USER_SUC,
  PUT_USER_FAL,
} from "../../../../constants/authTypes";
import {
  CLOSE_MODAL,
  CLOSE_TOAST,
  OPEN_TOAST,
} from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as authApi from "../../../../apis/auth";
import * as memberApi from "../../../../apis/member";
jest.mock("../../../../apis/auth", () => ({
  putUser: jest.fn(),
}));
jest.mock("../../../../apis/member", () => ({
  postAvatarUpload: jest.fn(),
}));
const worker = getWorker(eventListeners, PUT_USER);
describe("Redux-saga auth/putUser", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should update user and dispatch success actions when putUser succeeds without avatar", async () => {
    authApi.putUser.mockResolvedValue({
      data: {
        name: "Jay",
      },
    });
    const dispatched = await runWorkerSaga(worker, {
      user: {
        name: "Jay",
        lang: "en",
      },
    });
    expect(authApi.putUser).toHaveBeenCalledWith({
      name: "Jay",
      lang: "en",
    });
    expect(dispatched).toEqual([
      {
        type: SET_USER,
        payload: {
          user: {
            name: "Jay",
          },
        },
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.accountUpdateSuc,
      },
      {
        type: PUT_USER_SUC,
      },
    ]);
  });
  it("should upload avatar and dispatch success actions when putUser succeeds with avatar", async () => {
    authApi.putUser.mockResolvedValue({
      data: {
        name: "Jay",
      },
    });
    memberApi.postAvatarUpload.mockResolvedValue({
      data: {
        url: "icon",
      },
    });
    const avatar = [
      {
        raw: "base64data",
      },
    ];
    const dispatched = await runWorkerSaga(worker, {
      user: {
        name: "Jay",
        lang: "en",
        avatar,
      },
    });
    expect(memberApi.postAvatarUpload).toHaveBeenCalledWith({
      data: {
        file: avatar,
      },
    });
    expect(dispatched).toEqual([
      {
        type: SET_USER,
        payload: {
          user: {
            name: "Jay",
          },
        },
      },
      {
        type: SET_USER,
        payload: {
          user: {
            icon_url: "data:image/png;base64,base64data",
            confirmed: true,
          },
        },
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.accountUpdateSuc,
      },
      {
        type: PUT_USER_SUC,
      },
    ]);
  });
  it("should dispatch failed toast when putUser response has no data", async () => {
    authApi.putUser.mockResolvedValue({
      data: null,
    });
    const dispatched = await runWorkerSaga(
      worker,
      {
        user: {
          name: "Jay",
          lang: "en",
        },
      },
      {
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );
    expect(dispatched).toEqual([
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.accountUpdateFal,
      },
      {
        type: PUT_USER_FAL,
      },
    ]);
  });
  it("should dispatch failed toast when avatar upload fails", async () => {
    authApi.putUser.mockResolvedValue({
      data: {
        name: "Jay",
      },
    });
    memberApi.postAvatarUpload.mockResolvedValue({
      data: null,
    });
    const avatar = [
      {
        raw: "base64data",
      },
    ];
    const dispatched = await runWorkerSaga(
      worker,
      {
        user: {
          name: "Jay",
          lang: "en",
          avatar,
        },
      },
      {
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );
    expect(dispatched).toEqual([
      {
        type: SET_USER,
        payload: {
          user: {
            name: "Jay",
          },
        },
      },
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.accountUpdateFal,
      },
      {
        type: PUT_USER_FAL,
      },
    ]);
  });
  it("should dispatch failed toast when putUser api throws", async () => {
    authApi.putUser.mockRejectedValue(new Error("network error"));
    const dispatched = await runWorkerSaga(
      worker,
      {
        user: {
          name: "Jay",
          lang: "en",
        },
      },
      {
        onDispatch: respondTo(OPEN_TOAST, { type: CLOSE_TOAST }),
      },
    );
    expect(dispatched).toEqual([
      {
        type: CLOSE_MODAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.accountUpdateFal,
      },
      {
        type: PUT_USER_FAL,
      },
    ]);
  });
});
