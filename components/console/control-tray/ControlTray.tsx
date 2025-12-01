/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import cn from 'classnames';
import { memo, ReactNode, useEffect, useRef, useState } from 'react';
import { AudioRecorder } from '../../../lib/audio-recorder';
import { useLiveAPIContext } from '../../../contexts/LiveAPIContext';
import { useUI, useLogStore } from '@/lib/state';

export type ControlTrayProps = {
  children?: ReactNode;
};

function ControlTray({ children }: ControlTrayProps) {
  const [audioRecorder] = useState(() => new AudioRecorder());
  const [muted, setMuted] = useState(false);
  const [volume, setVolume] = useState(0);
  const [isClipped, setIsClipped] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const historyRef = useRef<number[]>(new Array(40).fill(0));
  
  const { client, connected, connect, disconnect } = useLiveAPIContext();
  const { toggleSidebar } = useUI();
  const { clearTurns } = useLogStore();

  useEffect(() => {
    if (!connected) {
      setMuted(false);
      setVolume(0);
      setIsClipped(false);
      historyRef.current.fill(0);
    }
  }, [connected]);

  useEffect(() => {
    const onData = (base64: string) => {
      client.sendRealtimeInput([{ mimeType: 'audio/pcm;rate=16000', data: base64 }]);
    };
    
    const onVolumetrics = (metrics: { volume: number; clipped: boolean }) => {
        setVolume(metrics.volume);
        if (metrics.clipped) {
          setIsClipped(true);
          setTimeout(() => setIsClipped(false), 1000);
        }
        historyRef.current.shift();
        historyRef.current.push(metrics.volume);
    };

    if (connected && !muted && audioRecorder) {
      audioRecorder.on('data', onData);
      audioRecorder.on('volumetrics', onVolumetrics);
      audioRecorder.start();
    } else {
      audioRecorder.stop();
    }
    return () => {
      audioRecorder.off('data', onData);
      audioRecorder.off('volumetrics', onVolumetrics);
    };
  }, [connected, client, muted, audioRecorder]);

  // Visualizer Loop
  useEffect(() => {
    let animationFrameId: number;

    const draw = () => {
      if (canvasRef.current) {
          const ctx = canvasRef.current.getContext('2d');
          if (ctx) {
              const width = canvasRef.current.width;
              const height = canvasRef.current.height;
              
              ctx.clearRect(0, 0, width, height);
              
              // Dynamic Waveform
              const barWidth = width / historyRef.current.length;
              const centerX = width / 2;
              
              // Mirror effect from center
              historyRef.current.forEach((val, i) => {
                 // Symmetrical layout
                 const h = Math.max(2, val * height * 1.5); 
                 
                 // Color logic
                 if (isClipped) ctx.fillStyle = '#ff3b30'; // Red
                 else if (val > 0.05) ctx.fillStyle = '#34c759'; // Green active
                 else ctx.fillStyle = '#3a3a3c'; // Idle gray

                 // Draw bar
                 const x = i * barWidth;
                 const y = (height - h) / 2;
                 ctx.fillRect(x, y, barWidth - 2, h);
              });
          }
      }
      animationFrameId = requestAnimationFrame(draw);
    };
    
    draw();
    return () => cancelAnimationFrame(animationFrameId);
  }, [volume, isClipped]);

  const handleMicToggle = () => {
    if (connected) setMuted(!muted);
  };

  const handleCallToggle = () => {
    if (connected) disconnect();
    else connect();
  };

  return (
    <section className="control-tray">
      
      {/* Row 1: Visualizer */}
      <div className="tray-visualizer">
        <canvas ref={canvasRef} className="audio-scope" width="300" height="40" />
        {isClipped && <span className="clip-indicator">CLIP</span>}
      </div>

      {/* Row 2: Controls */}
      <div className="tray-controls">
        
        {/* Left: Settings / Menu */}
        <button 
          className={cn('action-button secondary', { active: false })} 
          onClick={toggleSidebar}
          aria-label="Settings"
        >
          <span className="material-symbols-outlined">tune</span>
        </button>

        {/* Center: CALL Button */}
        <div className="call-button-container">
          <button
            className={cn('action-button call', { connected })}
            onClick={handleCallToggle}
            aria-label={connected ? "End Call" : "Call"}
          >
            <span className="material-symbols-outlined filled">
              {connected ? 'call_end' : 'call'}
            </span>
          </button>
        </div>

        {/* Right: Mute */}
        <button
          className={cn('action-button secondary', { active: muted })}
          onClick={handleMicToggle}
          disabled={!connected}
          aria-label="Mute"
        >
          <span className="material-symbols-outlined filled">
            {muted ? 'mic_off' : 'mic'}
          </span>
        </button>

      </div>
      {children}
    </section>
  );
}

export default memo(ControlTray);