import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { 
  Video, VideoOff, Radio, Users, Heart, Share2, 
  ShoppingBag, Sparkles, AlertCircle, Camera 
} from 'lucide-react';

interface LiveCameraViewerProps {
  activeProduct: Product;
  selectedPlatform: string;
}

export default function LiveCameraViewer({ activeProduct, selectedPlatform }: LiveCameraViewerProps) {
  const [cameraActive, setCameraActive] = useState(false);
  const [demoActive, setDemoActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [floatingHearts, setFloatingHearts] = useState<Array<{ id: number; left: number; delay: number }>>([]);

  const toggleCamera = async () => {
    if (cameraActive || demoActive) {
      // Stop the stream
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      setStream(null);
      setCameraActive(false);
      setDemoActive(false);
    } else {
      setError(null);
      try {
        const mediaStream = await navigator.mediaDevices.getUserMedia({
          video: { width: 480, height: 640, facingMode: 'user' },
          audio: false
        });
        setStream(mediaStream);
        setCameraActive(true);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
        }
      } catch (err: any) {
        console.error("Camera access error:", err);
        setError("Permiso denegado o restricciones del iframe. ¡Prueba la Vista Simulada abajo o abre la app en una nueva pestaña!");
        // Enable demo mode as an intelligent fallback automatically so they don't get stuck!
        setDemoActive(true);
      }
    }
  };

  const startDemoMode = () => {
    setError(null);
    setDemoActive(true);
    setCameraActive(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, [stream]);

  // Generate floating hearts to simulate TikTok reactions
  useEffect(() => {
    const interval = setInterval(() => {
      const id = Date.now();
      const left = Math.floor(Math.random() * 80) + 10; // percentage
      const delay = Math.random() * 2;
      setFloatingHearts(prev => [...prev.slice(-15), { id, left, delay }]);
    }, 2500);

    return () => clearInterval(interval);
  }, []);

  return (
    <div id="live-camera-viewer" className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-[520px] justify-between relative overflow-hidden">
      
      {/* Background overlay design when camera/demo is inactive */}
      {!cameraActive && !demoActive && (
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-slate-900/80 to-slate-950 flex flex-col items-center justify-center p-6 text-center z-0">
          <div className="w-16 h-16 rounded-full bg-blue-600/10 border border-blue-500/20 flex items-center justify-center mb-4 text-blue-400">
            <Camera className="w-8 h-8 animate-pulse" />
          </div>
          <h3 className="text-sm font-bold uppercase tracking-widest text-slate-200 mb-2">Simulador de Cámara en Vivo</h3>
          <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed mb-4">
            Activa tu cámara web para simular cómo te verías transmitiendo en vivo con las métricas y la oferta del producto superpuestas en pantalla.
          </p>
          <div className="flex flex-col sm:flex-row gap-2 w-full max-w-xs justify-center">
            <button
              onClick={toggleCamera}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition flex items-center justify-center gap-1.5 uppercase shadow-lg shadow-blue-500/20 cursor-pointer flex-1"
            >
              <Video className="w-4 h-4" />
              Usar mi Cámara
            </button>
            <button
              onClick={startDemoMode}
              className="px-3 py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 rounded text-xs font-bold transition flex items-center justify-center gap-1.5 uppercase cursor-pointer flex-1"
            >
              <Radio className="w-4 h-4 text-rose-400" />
              Simular Sin Cámara
            </button>
          </div>
          
          {error && (
            <div className="mt-4 text-[10px] bg-slate-950/90 border border-rose-900/40 p-2.5 rounded-lg text-rose-400 flex items-start gap-1.5 max-w-xs">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <span className="text-left leading-relaxed">{error}</span>
            </div>
          )}
        </div>
      )}

      {/* Floating hearts container (TikTok live effect) */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {floatingHearts.map(heart => (
          <div
            key={heart.id}
            className="absolute bottom-16 text-rose-500 text-xl"
            style={{
              left: `${heart.left}%`,
              animation: `floatUpAndFade 4s ease-out forwards`,
              animationDelay: `${heart.delay}s`,
              opacity: 0
            }}
          >
            ❤️
          </div>
        ))}
      </div>

      {/* Camera Video stream */}
      {cameraActive && (
        <div className="absolute inset-0 bg-black z-0">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-cover opacity-80"
          />
        </div>
      )}

      {/* Fallback Beautiful Demo stream representing active presentation */}
      {demoActive && (
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-950 via-slate-900 to-blue-950 z-0 flex flex-col items-center justify-center">
          {/* Ambient lighting effects */}
          <div className="absolute top-1/4 left-1/4 w-48 h-48 bg-blue-500/10 rounded-full blur-[60px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-rose-500/10 rounded-full blur-[60px] animate-pulse" />

          {/* Simulated presenter waveform / visualizer representation */}
          <div className="flex flex-col items-center gap-3 relative z-10">
            <div className="w-20 h-20 rounded-full bg-slate-950/80 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-2xl relative">
              <span className="absolute inset-0 rounded-full border border-blue-400/20 animate-ping" />
              <Users className="w-10 h-10 text-blue-400" />
            </div>

            <div className="text-center">
              <div className="text-xs font-bold uppercase tracking-widest text-slate-200">
                Transmisión Simulada
              </div>
              <div className="text-[10px] text-slate-500 font-mono mt-1 flex items-center justify-center gap-1.5">
                <span className="flex h-1.5 w-1.5 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                </span>
                AUDIO ENTRANTE ACTIVO
              </div>
            </div>

            {/* Simulated Live Audio Equalizer Bars */}
            <div className="flex items-end gap-1 h-8 mt-2">
              <div className="w-1 bg-blue-500 rounded-full animate-[equalizer_0.8s_infinite_ease-in-out_alternate]" style={{ height: '30%' }} />
              <div className="w-1 bg-blue-400 rounded-full animate-[equalizer_0.5s_infinite_ease-in-out_alternate_0.1s]" style={{ height: '70%' }} />
              <div className="w-1 bg-rose-500 rounded-full animate-[equalizer_0.7s_infinite_ease-in-out_alternate_0.3s]" style={{ height: '95%' }} />
              <div className="w-1 bg-emerald-500 rounded-full animate-[equalizer_0.6s_infinite_ease-in-out_alternate_0.2s]" style={{ height: '50%' }} />
              <div className="w-1 bg-blue-500 rounded-full animate-[equalizer_0.9s_infinite_ease-in-out_alternate_0.4s]" style={{ height: '80%' }} />
            </div>
          </div>
        </div>
      )}

      {/* Overlay UI elements representing standard social platform live features */}
      <div className="relative z-10 flex flex-col h-full justify-between pointer-events-none">
        
        {/* Top Floating indicators */}
        <div className="flex items-start justify-between w-full">
          {/* Channel Name badge */}
          <div className="bg-black/40 backdrop-blur-md rounded-full py-1 px-3 border border-white/10 flex items-center gap-2">
            <div className="w-5 h-5 rounded-full bg-blue-600 flex items-center justify-center text-[9px] font-extrabold text-white">
              LV
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-bold text-white">Live Ventas Copilot</span>
              <span className="text-[8px] text-slate-300">Streaming en vivo</span>
            </div>
          </div>

          {/* Viewer counter */}
          <div className="bg-rose-600 rounded-full py-1 px-2.5 flex items-center gap-1 border border-rose-500/30">
            <Users className="w-3 h-3 text-white" />
            <span className="text-[9px] font-bold text-white font-mono">1.2K</span>
          </div>
        </div>

        {/* Center UI when camera or demo is active (to allow switching off) */}
        {(cameraActive || demoActive) && (
          <div className="flex justify-center w-full my-auto pointer-events-auto">
            <button
              onClick={toggleCamera}
              className="px-3 py-1.5 bg-black/60 hover:bg-black/80 text-white rounded border border-white/10 text-[10px] font-bold transition flex items-center gap-1 uppercase tracking-wider backdrop-blur-md cursor-pointer shadow-lg"
            >
              <VideoOff className="w-3.5 h-3.5 text-rose-500" />
              Detener Transmisión
            </button>
          </div>
        )}

        {/* Bottom Floating Pinned Offer (like pinned products on TikTok/Meli) */}
        <div className="w-full mt-auto bg-black/60 backdrop-blur-md border border-white/10 rounded-xl p-2.5 flex items-center gap-3 relative overflow-hidden">
          
          {/* Pulsing indicator to show it's active */}
          <div className="absolute top-1.5 right-2 flex items-center gap-1 bg-rose-500 rounded px-1.5 py-0.2 text-[8px] font-extrabold text-white uppercase tracking-wider">
            <span className="w-1 h-1 rounded-full bg-white animate-ping" />
            EN OFERTA
          </div>

          {/* Product miniature symbol */}
          <div className="w-11 h-11 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-blue-400 shrink-0 shadow-lg">
            <ShoppingBag className="w-5 h-5" />
          </div>

          {/* Product description and CTA */}
          <div className="min-w-0 flex-1">
            <span className="text-[8px] uppercase font-bold text-blue-400 tracking-wider">Mostrando Ahora:</span>
            <h4 className="text-[11px] font-extrabold text-white truncate leading-snug">
              {activeProduct.title}
            </h4>
            <div className="flex items-baseline gap-2 mt-0.5">
              <span className="text-xs font-black text-emerald-400 font-mono">
                {activeProduct.currency} {parseFloat(activeProduct.price).toLocaleString()}
              </span>
              {activeProduct.discount && (
                <span className="text-[9px] text-slate-300 font-bold bg-white/10 px-1 rounded">
                  {activeProduct.discount.split(' ')[0]}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Styled animation keyframes inside style tag */}
      <style>{`
        @keyframes floatUpAndFade {
          0% {
            transform: translateY(0) scale(0.8);
            opacity: 0;
          }
          10% {
            opacity: 0.9;
          }
          90% {
            opacity: 0.9;
          }
          100% {
            transform: translateY(-240px) scale(1.2);
            opacity: 0;
          }
        }
        @keyframes equalizer {
          0% {
            height: 10%;
          }
          100% {
            height: 100%;
          }
        }
      `}</style>
    </div>
  );
}
