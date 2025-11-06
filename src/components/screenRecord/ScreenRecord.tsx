import React, { useState, useRef, useEffect } from "react";

interface ScreenRecorderProps {
    targetWidth?: number;  // Desired video width
    targetHeight?: number; // Desired video height
    frameRate?: number;    // Recording frame rate
    videoBitsPerSecond?: number; // Video quality
    className?: string;
}

export const ScreenRecorder: React.FC<ScreenRecorderProps> = ({
    targetWidth = 1920,
    targetHeight = 1080,
    frameRate = 30,
    videoBitsPerSecond = 10_000_000,
    className,
}) => {
    const [recording, setRecording] = useState(false);
    const [videoUrl, setVideoUrl] = useState<string | null>(null);
    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const chunksRef = useRef<BlobPart[]>([]);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const videoElementRef = useRef<HTMLVideoElement>(null);
    const intervalRef = useRef<number>();

    const startRecording = async () => {
        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true,
            });

            const videoEl = document.createElement("video");
            videoEl.srcObject = screenStream;
            videoEl.play();
            videoElementRef.current = videoEl;

            const canvas = document.createElement("canvas");
            canvas.width = targetWidth;
            canvas.height = targetHeight;
            canvasRef.current = canvas;

            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            // Draw video frames to canvas
            intervalRef.current = window.setInterval(() => {
                ctx.drawImage(videoEl, 0, 0, targetWidth, targetHeight);
            }, 1000 / frameRate);

            // Capture canvas stream
            const canvasStream = canvas.captureStream(frameRate);
            const recorder = new MediaRecorder(canvasStream, {
                mimeType: "video/webm; codecs=vp9",
                videoBitsPerSecond,
            });

            chunksRef.current = [];

            recorder.ondataavailable = (event) => {
                if (event.data.size > 0) chunksRef.current.push(event.data);
            };

            recorder.onstop = () => {
                const blob = new Blob(chunksRef.current, { type: "video/webm" });
                const url = URL.createObjectURL(blob);
                setVideoUrl(url);
                screenStream.getTracks().forEach((track) => track.stop());
                clearInterval(intervalRef.current);
            };

            recorder.start();
            mediaRecorderRef.current = recorder;
            setRecording(true);
        } catch (err) {
            console.error("Error starting recording:", err);
        }
    };

    const stopRecording = () => {
        mediaRecorderRef.current?.stop();
        setRecording(false);
    };

    return (
        <div className={className}>
            <h1 className="text-2xl mb-4">High-Quality Screen Recorder</h1>
            <div className="mb-4">
                <button
                    onClick={startRecording}
                    disabled={recording}
                    className="px-4 py-2 mr-2 bg-green-500 text-white rounded"
                >
                    Start Recording
                </button>
                <button
                    onClick={stopRecording}
                    disabled={!recording}
                    className="px-4 py-2 bg-red-500 text-white rounded"
                >
                    Stop Recording
                </button>
            </div>

            {videoUrl && (
                <div>
                    <h2 className="text-xl mb-2">Recording Preview</h2>
                    <video
                        src={videoUrl}
                        controls
                        className="border rounded w-full max-w-3xl"
                    />
                    <a
                        href={videoUrl}
                        download="recording.webm"
                        className="mt-2 inline-block px-4 py-2 bg-blue-500 text-white rounded"
                    >
                        Download Recording
                    </a>
                </div>
            )}
        </div>
    );
};
