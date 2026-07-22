import { useRef, useEffect, useCallback } from "react";

interface VisualizerProps {
  getAnalyser: () => AnalyserNode | null;
  isPlaying: boolean;
  color: string;
}

export default function Visualizer({ getAnalyser, isPlaying, color }: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animFrameRef = useRef<number>(0);
  const barsRef = useRef<number[]>(new Array(32).fill(0));

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const analyser = getAnalyser();
    const width = canvas.width;
    const height = canvas.height;

    ctx.clearRect(0, 0, width, height);

    const barCount = 32;
    const barWidth = (width / barCount) * 0.7;
    const gap = (width / barCount) * 0.3;

    if (analyser && isPlaying) {
      const dataArray = new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(dataArray);

      for (let i = 0; i < barCount; i++) {
        const dataIndex = Math.floor((i / barCount) * dataArray.length);
        const value = dataArray[dataIndex] / 255;
        // Smooth the bars
        barsRef.current[i] += (value - barsRef.current[i]) * 0.3;
      }
    } else {
      // Decay bars when not playing
      for (let i = 0; i < barCount; i++) {
        barsRef.current[i] *= 0.92;
      }
    }

    for (let i = 0; i < barCount; i++) {
      const barHeight = Math.max(2, barsRef.current[i] * height * 0.9);
      const x = i * (barWidth + gap) + gap / 2;
      const y = height - barHeight;

      // Create gradient for each bar
      const gradient = ctx.createLinearGradient(x, y, x, height);
      gradient.addColorStop(0, color);
      gradient.addColorStop(1, color + "33");

      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.roundRect(x, y, barWidth, barHeight, 2);
      ctx.fill();
    }

    animFrameRef.current = requestAnimationFrame(draw);
  }, [getAnalyser, isPlaying, color]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = canvas.offsetWidth * 2;
      canvas.height = canvas.offsetHeight * 2;
    }
    animFrameRef.current = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animFrameRef.current);
    };
  }, [draw]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-16 opacity-80"
      style={{ imageRendering: "auto" }}
    />
  );
}
