import React, { useEffect, useRef } from 'react';

interface DeploymentCanvasProps {
  type: 'drone' | 'cyber' | 'irrigation';
  placeholderText: string;
}

export const DeploymentCanvas: React.FC<DeploymentCanvasProps> = ({ type, placeholderText }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let tick = 0;

    const render = () => {
      tick += 0.04;
      const width = canvas.width;
      const height = canvas.height;

      // Dark tactical canvas background
      ctx.fillStyle = '#0a0e11';
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.04)';
      ctx.lineWidth = 1;
      const gridSize = 24;
      for (let x = 0; x < width; x += gridSize) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += gridSize) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      if (type === 'drone') {
        // Agricultural Drone Simulation
        // Green field scan area
        ctx.fillStyle = 'rgba(34, 197, 94, 0.05)';
        ctx.fillRect(20, 20, width - 40, height - 40);

        // Scan lines (horizontal)
        const scanY = 20 + ((Math.sin(tick) + 1) / 2) * (height - 40);
        ctx.strokeStyle = 'rgba(229, 184, 59, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(20, scanY);
        ctx.lineTo(width - 20, scanY);
        ctx.stroke();

        // Field crop rows (isometric or parallel)
        ctx.strokeStyle = 'rgba(74, 222, 128, 0.2)';
        for (let i = 30; i < width - 30; i += 28) {
          ctx.beginPath();
          ctx.moveTo(i, height - 20);
          ctx.lineTo(i + 15, 30);
          ctx.stroke();
        }

        // Drone position
        const droneX = width / 2 + Math.cos(tick * 0.8) * 45;
        const droneY = height / 2 + Math.sin(tick * 0.9) * 20;

        // Drone crosshair
        ctx.strokeStyle = '#e5b83b';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(droneX, droneY, 14, 0, Math.PI * 2);
        ctx.stroke();

        // Drone radar beam
        ctx.fillStyle = 'rgba(229, 184, 59, 0.15)';
        ctx.beginPath();
        ctx.moveTo(droneX, droneY);
        ctx.arc(droneX, droneY, 32, tick, tick + 0.8);
        ctx.fill();

        // Target nodes in field
        const nodes = [
          { x: width * 0.3, y: height * 0.4, val: '98%' },
          { x: width * 0.7, y: height * 0.65, val: '94%' },
          { x: width * 0.5, y: height * 0.75, val: '96%' },
        ];
        nodes.forEach((n) => {
          ctx.fillStyle = 'rgba(34, 197, 94, 0.8)';
          ctx.beginPath();
          ctx.arc(n.x, n.y, 3, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (type === 'cyber') {
        // Cybersecurity Waveform & Node Network
        // Multi-sine wave
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.6)';
        ctx.beginPath();
        for (let x = 0; x < width; x += 4) {
          const y = height / 2 + Math.sin(x * 0.04 + tick * 2) * 22 + Math.cos(x * 0.02 - tick) * 12;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Yellow harmonic wave
        ctx.strokeStyle = 'rgba(229, 184, 59, 0.7)';
        ctx.beginPath();
        for (let x = 0; x < width; x += 4) {
          const y = height / 2 + Math.sin(x * 0.03 - tick * 1.5) * 16;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();

        // Central Shield node
        const cx = width / 2;
        const cy = height / 2;
        ctx.fillStyle = 'rgba(229, 184, 59, 0.15)';
        ctx.beginPath();
        ctx.arc(cx, cy, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#e5b83b';
        ctx.stroke();

        // Orbiting defense packets
        for (let i = 0; i < 4; i++) {
          const angle = tick * 1.5 + (i * Math.PI) / 2;
          const px = cx + Math.cos(angle) * 36;
          const py = cy + Math.sin(angle) * 20;
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(px - 2, py - 2, 4, 4);
        }
      } else if (type === 'irrigation') {
        // Precision Irrigation Schematics
        // Pipe grid
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.3)';
        ctx.lineWidth = 2;
        const midY = height / 2;
        ctx.beginPath();
        ctx.moveTo(30, midY);
        ctx.lineTo(width - 30, midY);
        ctx.stroke();

        // Droplet pulses
        const branches = [width * 0.25, width * 0.5, width * 0.75];
        branches.forEach((bx, idx) => {
          ctx.beginPath();
          ctx.moveTo(bx, midY - 25);
          ctx.lineTo(bx, midY + 25);
          ctx.stroke();

          // Spray radius
          const pulse = (Math.sin(tick * 2 + idx) + 1) * 12 + 4;
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
          ctx.beginPath();
          ctx.arc(bx, midY + 25, pulse, 0, Math.PI);
          ctx.stroke();

          // Valve indicator
          ctx.fillStyle = '#e5b83b';
          ctx.beginPath();
          ctx.arc(bx, midY, 4, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [type]);

  return (
    <div className="relative w-full h-[140px] bg-[#090d10] overflow-hidden flex items-center justify-center border-b border-[#232d34]">
      <canvas
        ref={canvasRef}
        width={380}
        height={140}
        className="w-full h-full object-cover"
      />
      {/* Centered label matching [ Placeholder ] style */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <span className="font-mono-tactical text-xs text-gray-300/90 tracking-wider bg-black/60 backdrop-blur-sm px-3 py-1 rounded border border-[#232d34]">
          {placeholderText}
        </span>
      </div>
    </div>
  );
};
