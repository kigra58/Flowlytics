'use client';

import { useEffect, useRef } from 'react';
import { HeatmapPoint } from '@/types';

interface HeatmapCanvasProps {
  points: HeatmapPoint[];
  width?: number;
  height?: number;
}

export function HeatmapCanvas({ points, width = 1280, height = 720 }: HeatmapCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !points.length) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, width, height);

    const maxCount = Math.max(...points.map((p) => p.count), 1);

    points.forEach(({ x, y, count }) => {
      const intensity = count / maxCount;
      const radius = Math.max(20, intensity * 60);

      const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
      gradient.addColorStop(0, `rgba(255, 0, 0, ${Math.min(0.9, intensity * 0.8)})`);
      gradient.addColorStop(0.4, `rgba(255, 165, 0, ${Math.min(0.6, intensity * 0.5)})`);
      gradient.addColorStop(0.7, `rgba(0, 0, 255, ${Math.min(0.3, intensity * 0.25)})`);
      gradient.addColorStop(1, 'rgba(0, 0, 255, 0)');

      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fillStyle = gradient;
      ctx.fill();
    });
  }, [points, width, height]);

  return (
    <div className="relative overflow-auto border border-gray-200 dark:border-gray-700 rounded-xl bg-gray-100 dark:bg-gray-900">
      <div className="relative" style={{ width, height }}>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="grid grid-cols-12 gap-4 opacity-5 w-full h-full p-8">
            {Array.from({ length: 48 }).map((_, i) => (
              <div key={i} className="bg-gray-400 rounded h-8" />
            ))}
          </div>
        </div>
        <canvas
          ref={canvasRef}
          width={width}
          height={height}
          className="absolute inset-0"
        />
        {points.map((point, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-red-500 rounded-full opacity-0 hover:opacity-100 transition-opacity cursor-help"
            style={{ left: point.x - 4, top: point.y - 4 }}
            title={`${point.count} click${point.count !== 1 ? 's' : ''} at (${Math.round(point.x)}, ${Math.round(point.y)})`}
          />
        ))}
      </div>
    </div>
  );
}
