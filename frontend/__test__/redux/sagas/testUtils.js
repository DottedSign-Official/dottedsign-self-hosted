export function getWorker(eventListeners, actionType) {
  const entry = eventListeners.find(
    (effect) => effect.payload.args[0] === actionType,
  );
  if (!entry) {
    throw new Error(`No watcher found for action type: ${actionType}`);
  }
  return entry.payload.args[1];
}

export const respondTo = (actionType, response) => (action) =>
  action.type === actionType ? response : undefined;

export async function runWorkerSaga(
  worker,
  payload,
  { dispatch = () => {}, getState, onDispatch } = {},
) {
  const { runSaga, stdChannel } = require("redux-saga");
  const channel = stdChannel();
  const dispatched = [];
  const env = {
    channel,
    dispatch: (action) => {
      dispatched.push(action);
      dispatch(action);
      const response = onDispatch?.(action);
      if (response) {
        queueMicrotask(() => channel.put(response));
      }
    },
  };
  if (getState) {
    env.getState = getState;
  }
  await runSaga(env, worker, payload).toPromise();
  return dispatched;
}
