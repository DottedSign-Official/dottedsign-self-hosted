import { runSaga } from "redux-saga";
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
import { genStateChange } from "../../../../redux/sagas/socket";
const runWaitForStateChange = async (payload, states) => {
  const dispatched = [];
  let call = 0;
  await runSaga(
    {
      dispatch: (action) => dispatched.push(action),
      getState: () => states[Math.min(call++, states.length - 1)],
    },
    genStateChange,
    payload,
  ).toPromise();
  return dispatched;
};
describe("Redux-saga socket/waitForStateChange", () => {
  it("should put CLEAR_SOCKET_STATUS_COMPLETE immediately when the socket key is already truthy", async () => {
    const dispatched = await runWaitForStateChange(
      {
        key: "chtApplied",
      },
      [
        {
          socket: {
            chtApplied: true,
          },
        },
      ],
    );
    expect(dispatched).toEqual([
      {
        type: socketActions.CLEAR_SOCKET_STATUS_COMPLETE,
        payload: "chtApplied",
      },
    ]);
  });
  it("should keep waiting until the socket key becomes truthy, then put CLEAR_SOCKET_STATUS_COMPLETE", async () => {
    const dispatched = await runWaitForStateChange(
      {
        key: "chtApplied",
      },
      [
        {
          socket: {
            chtApplied: false,
          },
        },
        {
          socket: {
            chtApplied: false,
          },
        },
        {
          socket: {
            chtApplied: true,
          },
        },
      ],
    );
    expect(dispatched).toEqual([
      {
        type: socketActions.CLEAR_SOCKET_STATUS_COMPLETE,
        payload: "chtApplied",
      },
    ]);
  });
});
