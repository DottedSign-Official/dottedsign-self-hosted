import "@testing-library/jest-dom";
import React from "react";
import { render, act, waitFor } from "@testing-library/react";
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

import * as helpers from "../../../containers/SignBoardPhoto/helpers";

// NOTE: useFaceDetection only assigns `videoRef.current` once a real <video>

function Harness({ onReady }) {
  const hook = useFaceDetection();
  onReady(hook);
  return <video ref={hook.videoRef} data-testid="video" />;
}

// NOTE: useFaceDetection.js keeps a module-level `faceApiModelPromise` cache

describe("useFaceDetection", () => {
  const originalMediaDevices = navigator.mediaDevices;
  let getUserMediaMock;
  let mockTracks;
  let mockStream;

  beforeEach(() => {
    faceapi.nets.tinyFaceDetector.loadFromUri.mockResolvedValue(undefined);
    faceapi.detectAllFaces.mockReset().mockResolvedValue([]);
    helpers.getServerTimestamp
      .mockReset()
      .mockResolvedValue("2024-01-01 00:00:00");
    helpers.applyDateWatermarkToCanvas
      .mockReset()
      .mockImplementation((canvas) => Promise.resolve(canvas));

    mockTracks = [{ stop: jest.fn() }];
    mockStream = { getTracks: () => mockTracks };
    getUserMediaMock = jest.fn().mockResolvedValue(mockStream);

    Object.defineProperty(navigator, "mediaDevices", {
      value: { getUserMedia: getUserMediaMock },
      configurable: true,
    });
  });

  afterEach(() => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: originalMediaDevices,
      configurable: true,
    });
  });

  const renderHarness = () => {
    let hookApi;
    const utils = render(<Harness onReady={(api) => (hookApi = api)} />);
    return { ...utils, getHook: () => hookApi };
  };

  const startVideo = (video, { videoWidth = 240, videoHeight = 200 } = {}) => {
    video.play = jest.fn();
    Object.defineProperty(video, "videoWidth", {
      value: videoWidth,
      configurable: true,
    });
    Object.defineProperty(video, "videoHeight", {
      value: videoHeight,
      configurable: true,
    });
    act(() => {
      video.onloadedmetadata();
    });
  };

  it("should start in a loading state with no error", () => {
    const { getHook } = renderHarness();

    expect(getHook().isFaceLoading).toBe(true);
    expect(getHook().isFaceDetected).toBe(false);
    expect(getHook().error).toBeNull();
  });

  it("should report camera_not_supported when getUserMedia is unavailable", async () => {
    Object.defineProperty(navigator, "mediaDevices", {
      value: undefined,
      configurable: true,
    });

    const { getHook } = renderHarness();

    await waitFor(() => {
      expect(getHook().isFaceLoading).toBe(false);
    });
    expect(getHook().error).toBe("camera_not_supported");
  });

  it("should set camera_not_supported when getUserMedia rejects", async () => {
    getUserMediaMock.mockRejectedValue(new Error("denied"));

    const { getHook } = renderHarness();

    await waitFor(() => {
      expect(getHook().error).toBe("camera_not_supported");
    });
    expect(getHook().isFaceLoading).toBe(false);
  });

  it("should attach the stream to the video element and stop loading once ready", async () => {
    const { getHook, getByTestId } = renderHarness();

    await waitFor(() => {
      expect(getUserMediaMock).toHaveBeenCalled();
    });

    const video = getByTestId("video");
    startVideo(video);

    expect(video.play).toHaveBeenCalled();
    expect(video.srcObject).toBe(mockStream);
    await waitFor(() => {
      expect(getHook().isFaceLoading).toBe(false);
    });
  });

  it("should detect a face and clear the error when faces are found", async () => {
    jest.useFakeTimers();
    faceapi.detectAllFaces.mockResolvedValue([{ box: {} }]);

    const { getHook, getByTestId } = renderHarness();

    await act(async () => {
      await Promise.resolve();
    });

    startVideo(getByTestId("video"));

    await act(async () => {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(getHook().isFaceDetected).toBe(true);
    expect(getHook().error).toBeNull();

    jest.useRealTimers();
  });

  it("should set camera_face_align when no faces are detected", async () => {
    jest.useFakeTimers();
    faceapi.detectAllFaces.mockResolvedValue([]);

    const { getHook, getByTestId } = renderHarness();

    await act(async () => {
      await Promise.resolve();
    });

    startVideo(getByTestId("video"));

    await act(async () => {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(getHook().isFaceDetected).toBe(false);
    expect(getHook().error).toBe("camera_face_align");

    jest.useRealTimers();
  });

  it("should stop the stream tracks and clear the video srcObject on stopCamera", async () => {
    const { getHook, getByTestId } = renderHarness();

    await act(async () => {
      await Promise.resolve();
    });

    const video = getByTestId("video");
    startVideo(video);

    act(() => {
      getHook().stopCamera();
    });

    expect(mockTracks[0].stop).toHaveBeenCalled();
    expect(video.srcObject).toBeNull();
  });

  it("should return null from capturePhoto when no face has been detected", async () => {
    const { getHook } = renderHarness();

    let photo;
    await act(async () => {
      photo = await getHook().capturePhoto();
    });

    expect(photo).toBeNull();
  });

  it("should return base64 image data from capturePhoto when a face is detected", async () => {
    jest.useFakeTimers();
    faceapi.detectAllFaces.mockResolvedValue([{ box: {} }]);

    const { getHook, getByTestId } = renderHarness();

    await act(async () => {
      await Promise.resolve();
    });

    startVideo(getByTestId("video"));

    await act(async () => {
      jest.advanceTimersByTime(500);
      await Promise.resolve();
      await Promise.resolve();
    });

    expect(getHook().isFaceDetected).toBe(true);

    let photo;
    await act(async () => {
      photo = await getHook().capturePhoto();
    });

    expect(helpers.getServerTimestamp).toHaveBeenCalled();
    expect(helpers.applyDateWatermarkToCanvas).toHaveBeenCalled();
    expect(typeof photo).toBe("string");

    jest.useRealTimers();
  });
});
