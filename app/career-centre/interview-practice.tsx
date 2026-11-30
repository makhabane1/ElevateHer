"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Download, Mic, Square, Trash2 } from "lucide-react";

type RecordingMode = "audio" | "video";

export function InterviewPracticeRecorder() {
  const [mode, setMode] = useState<RecordingMode>("video");
  const [starting, setStarting] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordingUrl, setRecordingUrl] = useState<string | null>(null);
  const [recordingType, setRecordingType] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [reflections, setReflections] = useState<string[]>([]);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const previewRef = useRef<HTMLVideoElement>(null);
  const recordingUrlRef = useRef<string | null>(null);

  useEffect(
    () => () => {
      const recorder = recorderRef.current;
      if (recorder) {
        recorder.ondataavailable = null;
        recorder.onstop = null;
        recorder.onerror = null;
        if (recorder.state !== "inactive") recorder.stop();
      }
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (recordingUrlRef.current)
        URL.revokeObjectURL(recordingUrlRef.current);
    },
    [],
  );

  function clearRecording() {
    if (recordingUrlRef.current) URL.revokeObjectURL(recordingUrlRef.current);
    recordingUrlRef.current = null;
    setRecordingUrl(null);
    setRecordingType("");
  }

  async function startRecording() {
    setError(null);
    clearRecording();
    if (
      !navigator.mediaDevices?.getUserMedia ||
      typeof MediaRecorder === "undefined"
    ) {
      setError("Recording is not supported by this browser.");
      return;
    }

    setStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia(
        mode === "video"
          ? {
              audio: true,
              video: { width: { ideal: 640 }, height: { ideal: 480 } },
            }
          : { audio: true, video: false },
      );
      streamRef.current = stream;
      if (previewRef.current && mode === "video") {
        previewRef.current.srcObject = stream;
        await previewRef.current.play().catch(() => undefined);
      }

      const recorder = new MediaRecorder(stream);
      recorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size) chunksRef.current.push(event.data);
      };
      recorder.onerror = () => {
        setError("Recording stopped unexpectedly. Please try again.");
        if (recorder.state !== "inactive") recorder.stop();
      };
      recorder.onstop = () => {
        const type = recorder.mimeType || "video/webm";
        const blob = new Blob(chunksRef.current, { type });
        stream.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
        if (previewRef.current) previewRef.current.srcObject = null;
        setRecording(false);
        setStarting(false);
        if (!blob.size) {
          setError("No recording was captured. Please try again.");
          return;
        }
        const url = URL.createObjectURL(blob);
        recordingUrlRef.current = url;
        setRecordingUrl(url);
        setRecordingType(type);
      };
      recorder.start();
      setRecording(true);
      setStarting(false);
    } catch (caught) {
      streamRef.current?.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
      if (previewRef.current) previewRef.current.srcObject = null;
      setStarting(false);
      const name = caught instanceof DOMException ? caught.name : "";
      setError(
        name === "NotAllowedError"
          ? "Camera or microphone permission was denied. Allow access in your browser settings and try again."
          : "Could not start recording. Check that your camera and microphone are available, then try again.",
      );
    }
  }

  function stopRecording() {
    const recorder = recorderRef.current;
    if (recorder && recorder.state !== "inactive") recorder.stop();
  }

  const extension = recordingType.includes("mp4") ? "mp4" : "webm";

  return (
    <div className="space-y-3 rounded-xl bg-brand-light/50 p-4">
      <div>
        <h4 className="text-sm font-semibold text-plum">Record a practice answer</h4>
        <p className="mt-1 text-xs text-body">
          Record audio or video, then replay and review your answer. It stays on
          this page and is never uploaded; download it if you want to keep it.
        </p>
      </div>

      <fieldset disabled={starting || recording}>
        <legend className="text-xs font-medium text-plum">Recording mode</legend>
        <div className="mt-2 flex gap-2">
          {(["video", "audio"] as const).map((option) => (
            <label
              key={option}
              className={`inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-medium focus-within:ring-2 focus-within:ring-brand/50 ${
                mode === option
                  ? "border-brand bg-white text-brand-deep"
                  : "border-line bg-white/60 text-body"
              }`}
            >
              <input
                type="radio"
                name="recording-mode"
                value={option}
                checked={mode === option}
                onChange={() => setMode(option)}
                className="sr-only"
              />
              {option === "video" ? (
                <Camera className="h-3.5 w-3.5" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
              {option === "video" ? "Camera + mic" : "Mic only"}
            </label>
          ))}
        </div>
      </fieldset>

      {mode === "video" && (
        <video
          ref={previewRef}
          autoPlay
          muted
          playsInline
          aria-label="Live camera preview"
          hidden={!starting && !recording}
          className="aspect-video w-full rounded-xl bg-black object-cover"
        />
      )}

      {recordingUrl &&
        (recordingType.startsWith("audio/") ? (
          <audio
            src={recordingUrl}
            controls
            className="w-full"
            aria-label="Play back your recorded answer"
          />
        ) : (
          <video
            src={recordingUrl}
            controls
            playsInline
            className="aspect-video w-full rounded-xl bg-black"
            aria-label="Play back your recorded answer"
          />
        ))}

      <div className="flex flex-wrap gap-2">
        {!recording ? (
          <button
            type="button"
            onClick={startRecording}
            disabled={starting}
            className="inline-flex items-center gap-2 rounded-xl bg-brand px-4 py-2 text-xs font-medium text-white hover:bg-brand-deep disabled:opacity-60"
          >
            {mode === "video" ? (
              <Camera className="h-4 w-4" />
            ) : (
              <Mic className="h-4 w-4" />
            )}
            {starting ? "Starting…" : recordingUrl ? "Record again" : "Start recording"}
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2 text-xs font-medium text-white hover:bg-rose-700"
          >
            <Square className="h-3.5 w-3.5 fill-current" /> Stop recording
          </button>
        )}
        {recordingUrl && (
          <>
            <a
              href={recordingUrl}
              download={`interview-practice.${extension}`}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-body hover:bg-brand-light"
            >
              <Download className="h-4 w-4" /> Download
            </a>
            <button
              type="button"
              onClick={clearRecording}
              className="inline-flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-xs font-medium text-body hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" /> Delete
            </button>
          </>
        )}
      </div>

      {error && (
        <p role="alert" className="text-xs text-rose-700">
          {error}
        </p>
      )}

      <fieldset className="space-y-2">
        <legend className="text-xs font-semibold text-plum">
          Quick self-review
        </legend>
        {[
          "Did I answer the question clearly?",
          "Did I give a specific example?",
          "Was my pace and tone easy to follow?",
          "What is one thing I would improve?",
        ].map((item) => (
          <label key={item} className="flex items-start gap-2 text-xs text-body">
            <input
              type="checkbox"
              checked={reflections.includes(item)}
              onChange={(event) =>
                setReflections((current) =>
                  event.target.checked
                    ? [...current, item]
                    : current.filter((value) => value !== item),
                )
              }
              className="mt-0.5 accent-brand"
            />
            {item}
          </label>
        ))}
      </fieldset>
    </div>
  );
}
