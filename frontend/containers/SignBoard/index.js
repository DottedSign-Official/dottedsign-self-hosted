import React, { useRef, useState, useEffect } from "react";
import { useTranslation } from "next-i18next";
import SignBoard from "../../components/SignBoard";
import { getCaptureInterval } from "./helpers";

const Signboard = ({
  id,
  onClose,
  onSignSave,
  category,
  modes,
  currentMode,
  onModeChange,
}) => {
  const { t } = useTranslation("settings");
  const refCanvas = useRef(null);
  const timer = useRef(null);
  const frames = useRef([]);
  const captureStart = useRef(null);
  const [color, setColor] = useState("black");
  const [isValid, setIsValid] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const onSetColor = (val) => setColor(val);

  const captureFrame = () => {
    frames.current.push(refCanvas.current.replaceDataURLBackground());
  };

  const scheduleNextCapture = () => {
    clearInterval(timer.current);
    const elapsedMs = Date.now() - captureStart.current;
    timer.current = setInterval(() => {
      captureFrame();
      scheduleNextCapture();
    }, getCaptureInterval(elapsedMs));
  };

  const onStart = () => {
    if (!captureStart.current) {
      captureStart.current = Date.now();
    }
    captureFrame();
    scheduleNextCapture();
  };

  const onStop = () => {
    clearInterval(timer.current);
    if (refCanvas.current.isSizeValid()) {
      setIsValid(true);
    }
  };

  useEffect(() => {
    return () => clearInterval(timer.current);
  }, []);

  const onClear = () => {
    setIsValid(false);

    if (refCanvas && refCanvas.current) {
      refCanvas.current.clear();
      frames.current = [];
      captureStart.current = null;

      if (refCanvas.current.clearRecordCanvas) {
        refCanvas.current.clearRecordCanvas();
      }

      if (refCanvas.current.clearPenData) {
        refCanvas.current.clearPenData();
      }
    }
  };

  const onExport = () => {
    if (!refCanvas || !refCanvas.current) {
      return;
    }

    setIsProcessing(true);

    try {
      frames.current.push(refCanvas.current.replaceDataURLBackground());

      const signTemp = refCanvas.current
        .getTrimmedCanvas()
        .toDataURL("image/png");

      const trim = signTemp.split("data:image/png;base64,")[1];

      // NOTE: get pen data as a string with enhanced format
      let stroke = "";
      if (refCanvas.current.getPenData) {
        const penData = refCanvas.current.getPenData();
        stroke = penData
          .map(
            (point) =>
              `${point.x},${point.y},${point.pressure},${point.timestamp},${
                point.isNewStroke ? "true" : "false"
              }`,
          )
          .join("\n");
      }

      onSignSave({
        raw: trim,
        base64_images: frames.current,
        sign_stroke: stroke,
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <SignBoard
      t={t}
      refCanvas={refCanvas}
      id={id}
      modes={modes}
      currentMode={currentMode}
      color={color}
      category={category}
      isValid={isValid}
      isProcessing={isProcessing}
      onClose={onClose}
      onModeChange={onModeChange}
      onSetColor={onSetColor}
      onStart={onStart}
      onStop={onStop}
      onClear={onClear}
      onExport={onExport}
    />
  );
};

export default Signboard;
