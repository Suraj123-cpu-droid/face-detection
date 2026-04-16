import { useEffect, useRef, useState } from "react";
import {
  FaceLandmarker,
  FilesetResolver
} from "@mediapipe/tasks-vision";

import { getExpression } from "../utils/expressionLogic";

export default function FaceExpression() {
  const videoRef = useRef(null);
  const landmarkerRef = useRef(null);
  const animationRef = useRef(null);
  const streamRef = useRef(null);

  const [expression, setExpression] = useState("Idle");
  const [isRunning, setIsRunning] = useState(false);
  const [captured, setCaptured] = useState("");

  // ✅ Initialize model only once
  useEffect(() => {
    const loadModel = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );

      landmarkerRef.current =
        await FaceLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
          },
          outputFaceBlendshapes: true,
          runningMode: "VIDEO",
          numFaces: 1
        });
    };

    loadModel();

    return () => stopCamera();
  }, []);

  // ▶️ Start Camera
  const startCamera = async () => {
    if (isRunning) return;

    const stream = await navigator.mediaDevices.getUserMedia({
      video: true
    });

    streamRef.current = stream;
    videoRef.current.srcObject = stream;
    await videoRef.current.play();

    setIsRunning(true);
    detect();
  };

  // ⏹️ Stop Camera
  const stopCamera = () => {
    setIsRunning(false);

    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
    }

    setExpression("Stopped");
  };

  // 🔁 Detection Loop
  const detect = () => {
    if (
      !landmarkerRef.current ||
      !videoRef.current ||
      !isRunning
    )
      return;

    const results =
      landmarkerRef.current.detectForVideo(
        videoRef.current,
        performance.now()
      );

    if (results.faceBlendshapes?.length > 0) {
      const blendshapes =
        results.faceBlendshapes[0].categories;

      const currentExpression =
        getExpression(blendshapes);

      setExpression(currentExpression);
    }

    animationRef.current =
      requestAnimationFrame(detect);
  };

  // 📸 Capture Expression
  const captureExpression = () => {
    setCaptured(expression);
  };

  return (
    <div style={{ textAlign: "center" }}>
      <video
        ref={videoRef}
        style={{
          width: "400px",
          borderRadius: "12px",
          marginTop: "20px"
        }}
        playsInline
      />

      <h2>Live: {expression}</h2>

      <div style={{ marginTop: "15px" }}>
        <button onClick={startCamera}>▶️ Start</button>
        <button onClick={stopCamera} style={{ marginLeft: "10px" }}>
          ⏹️ Stop
        </button>
        <button
          onClick={captureExpression}
          style={{ marginLeft: "10px" }}
        >
          📸 Capture
        </button>
      </div>

      {captured && (
        <h3 style={{ marginTop: "20px" }}>
          Captured: {captured}
        </h3>
      )}
    </div>
  );
}