import eventListeners from "../../../../redux/sagas/create";
import { getWorker, runWorkerSaga } from "../testUtils";
import {
  SET_ATTACHMENTS,
  SET_ATTACHMENTS_SUC,
} from "../../../../constants/createTypes";
import { OPEN_TOAST, CLOSE_MODAL } from "../../../../constants/commonTypes";
import toastStatus from "../../../../constants/toast";

// NOTE: redux/sagas/create.js unconditionally imports apis/create, apis/sign

jest.mock("../../../../apis/create", () => ({}));
jest.mock("../../../../apis/sign", () => ({}));
jest.mock("../../../../redux/sagas/socket", () => ({}));

const worker = getWorker(eventListeners, SET_ATTACHMENTS);

describe("Redux-saga create/setAttachments", () => {
  it("should dispatch SET_ATTACHMENTS_SUC and close the modal when assignes exist and isModal is true", async () => {
    const attachments = [{ attachment_id: "att-1" }];

    const dispatched = await runWorkerSaga(
      worker,
      { data: { attachments, isModal: true } },
      { getState: () => ({ create: { assignes: [{ uid: "u1" }] } }) },
    );

    expect(dispatched).toEqual([
      { type: SET_ATTACHMENTS_SUC, payload: attachments },
      { type: CLOSE_MODAL },
    ]);
  });

  it("should dispatch SET_ATTACHMENTS_SUC without closing the modal when isModal is false", async () => {
    const attachments = [{ attachment_id: "att-1" }];

    const dispatched = await runWorkerSaga(
      worker,
      { data: { attachments, isModal: false } },
      { getState: () => ({ create: { assignes: [{ uid: "u1" }] } }) },
    );

    expect(dispatched).toEqual([
      { type: SET_ATTACHMENTS_SUC, payload: attachments },
    ]);
  });

  it("should dispatch a commonError toast when there are no assignes yet", async () => {
    const dispatched = await runWorkerSaga(
      worker,
      { data: { attachments: [], isModal: false } },
      { getState: () => ({ create: { assignes: null } }) },
    );

    expect(dispatched).toEqual([
      { type: OPEN_TOAST, payload: toastStatus.commonError },
    ]);
  });
});
