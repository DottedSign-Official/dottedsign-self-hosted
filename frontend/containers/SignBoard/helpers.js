export const getCaptureInterval = (elapsedMs) => {
  return elapsedMs < 30000 ? 100 : 300;
};
