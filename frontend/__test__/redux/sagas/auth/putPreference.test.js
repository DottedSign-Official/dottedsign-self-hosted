import eventListeners from "../../../../redux/sagas/auth";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  PUT_PREFERENCE,
  PUT_PREFERENCE_SUC,
  PUT_PREFERENCE_FAL,
  SET_USER,
} from "../../../../constants/authTypes";
import { OPEN_TOAST } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";
import * as authApi from "../../../../apis/auth";
jest.mock("../../../../apis/auth", () => ({
  putPreference: jest.fn(),
}));
jest.mock("../../../../apis/member", () => ({}));
const worker = getWorker(eventListeners, PUT_PREFERENCE);
describe("Redux-saga auth/putPreference", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });
  it.each(["", "abc"])(
    "should dispatch validation failure when phone number is invalid (%j)",
    async (phone_number) => {
      const dispatched = await runWorkerSaga(worker, {
        data: {
          otp_via_phone: true,
          phone_number,
        },
      });
      expect(authApi.putPreference).not.toHaveBeenCalled();
      expect(dispatched).toEqual([
        {
          type: PUT_PREFERENCE_FAL,
        },
        {
          type: OPEN_TOAST,
          payload: toastStatus.preferenceUpdateFal,
        },
      ]);
    },
  );
  it("should call putPreference with phone data when otp_via_phone is on with valid phone", async () => {
    authApi.putPreference.mockResolvedValue({
      data: {
        otp_via_phone: true,
      },
    });
    const data = {
      otp_via_phone: true,
      phone_number: "123456789",
    };
    await runWorkerSaga(worker, {
      data,
    });
    expect(authApi.putPreference).toHaveBeenCalledWith(data);
  });
  it("should call putPreference with cleared phone fields when otp_via_phone is off", async () => {
    authApi.putPreference.mockResolvedValue({
      data: {
        otp_via_phone: false,
      },
    });
    const data = {
      otp_via_phone: false,
      phone_number: "123456789",
    };
    await runWorkerSaga(worker, {
      data,
    });
    expect(authApi.putPreference).toHaveBeenCalledWith({
      otp_via_phone: false,
      phone_number: null,
      phone_code: null,
    });
  });
  it("should dispatch success actions when putPreference succeeds", async () => {
    const respData = {
      otp_via_phone: false,
    };
    authApi.putPreference.mockResolvedValue({
      data: respData,
    });
    const data = {
      otp_via_phone: false,
    };
    const dispatched = await runWorkerSaga(worker, {
      data,
    });
    expect(dispatched).toEqual([
      {
        type: SET_USER,
        payload: {
          user: respData,
        },
      },
      {
        type: PUT_PREFERENCE_SUC,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.preferenceUpdateSuc,
      },
    ]);
  });
  it("should dispatch failed actions when putPreference response has error_code", async () => {
    authApi.putPreference.mockResolvedValue({
      error_code: 400001,
    });
    const data = {
      otp_via_phone: false,
    };
    const dispatched = await runWorkerSaga(worker, {
      data,
    });
    expect(dispatched).toEqual([
      {
        type: PUT_PREFERENCE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.preferenceUpdateFal,
      },
    ]);
  });
  it("should dispatch failed actions when putPreference api throws", async () => {
    authApi.putPreference.mockRejectedValue(new Error("network error"));
    const data = {
      otp_via_phone: false,
    };
    const dispatched = await runWorkerSaga(worker, {
      data,
    });
    expect(dispatched).toEqual([
      {
        type: PUT_PREFERENCE_FAL,
      },
      {
        type: OPEN_TOAST,
        payload: toastStatus.preferenceUpdateFal,
      },
    ]);
  });
});
