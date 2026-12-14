import "@testing-library/jest-dom";
import React from "react";
import { render, waitFor } from "@testing-library/react";
import useFaceDetection from "../../../containers/SignBoardPhoto/useFaceDetection";

jest.mock("../../../containers/SignBoardPhoto/helpers", () => ({
  getServerTimestamp: jest.fn(),
  applyDateWatermarkToCanvas: jest.fn(),
}));

jest.mock("face-api.js", () => ({
  nets: {
    tinyFaceDetector: {
      loadFromUri: jest.fn(),
    },
  },
  detectAllFaces: jest.fn(),
  TinyFaceDetectorOptions: jest.fn(),
}));

import * as faceapi from "face-api.js";

// NOTE: this scenario lives in its own file so useFaceDetection.js's

function Harness({ onReady }) {
  const hook = useFaceDetection();
  onReady(hook);
  return <video ref={hook.videoRef} data-testid="video" />;
}

it("should set camera_face_model_error when loading models fails", async () => {
  faceapi.nets.tinyFaceDetector.loadFromUri.mockRejectedValue(
    new Error("load failed"),
  );
  const getUserMediaMock = jest.fn();
  Object.defineProperty(navigator, "mediaDevices", {
    value: { getUserMedia: getUserMediaMock },
    configurable: true,
  });

  let hookApi;
  render(<Harness onReady={(api) => (hookApi = api)} />);

  await waitFor(() => {
    expect(hookApi.error).toBe("camera_face_model_error");
  });
  expect(getUserMediaMock).not.toHaveBeenCalled();
});
