import React, { useState, useEffect, useRef } from 'react';
import { Product, PitchLog, SellerTone } from '../types';
import { Flame, Sparkles, Copy, Play, Trash2, Clock, Pause, Check } from 'lucide-react';

interface PitchPanelProps {
  activeProduct: Product;
  selectedTone: SellerTone;
  selectedPlatform: string;
  pitches: PitchLog[];
  onAddPitch: (pitch: PitchLog) => void;
  onClearPitches: () => void;
  onSpeak: (text: string) => void;
}

export default function PitchPanel({
  activeProduct,
  selectedTone,
  selectedPlatform,
  pitches,
  onAddPitch,
  onClearPitches,
  onSpeak
}: PitchPanelProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [autoGenerate, setAutoGenerate] = useState(false);
  const [intervalSeconds, setIntervalSeconds] = useState(45);
  const [timeLeft, setTimeLeft] = useState(intervalSeconds);
  const [copiedPitchId, setCopiedPitchId] = useState<string | null>(null);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const handleGeneratePitch = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/pitch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: activeProduct,
          recentPitches: pitches.slice(0, 5).map(p => p.pitch),
          tone: selectedTone,
          platform: selectedPlatform
        })
      });

      const data = await response.json();
      if (data.success && data.pitch) {
        const newPitchLog: PitchLog = {
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          pitch: data.pitch
        };
        onAddPitch(newPitchLog);

        // If auto speaking is active inside CommentComposer, we can also read this pitch
        // For security or discretion, let the user trigger voice manually unless they want it.
      } else {
        setError(data.error || 'Error al generar pitch.');
      }
    } catch (err) {
      setError('Error de red al conectar con el copiloto.');
    } finally {
      setLoading(false);
    }
  };

  // Auto-generation timer effect
  useEffect(() => {
    if (autoGenerate) {
      setTimeLeft(intervalSeconds);
      
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleGeneratePitch();
            return intervalSeconds;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [autoGenerate, intervalSeconds, activeProduct, selectedTone]);

  const handleCopyPitch = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPitchId(id);
    setTimeout(() => setCopiedPitchId(null), 2000);
  };

  const percentComplete = autoGenerate ? ((intervalSeconds - timeLeft) / intervalSeconds) * 100 : 0;

  return (
    <div id="pitch-panel" className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-3 border-b border-slate-800/60 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <Flame className="w-4 h-4 text-amber-500 animate-pulse" />
            Guión Continuo / Pitch de Venta
          </h2>
          {pitches.length > 0 && (
            <button
              onClick={onClearPitches}
              className="p-1 text-slate-500 hover:text-slate-300 rounded hover:bg-slate-950 cursor-pointer"
              title="Borrar guión"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Pitch Auto-generation Configuration */}
        <div className="bg-slate-950/70 p-3 rounded-lg border border-slate-800/80 mb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              Sugerencias Automáticas (Silencio)
            </span>
            <button
              onClick={() => setAutoGenerate(!autoGenerate)}
              className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all cursor-pointer flex items-center gap-1 ${
                autoGenerate 
                  ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30' 
                  : 'bg-slate-800 text-slate-400 border border-slate-700'
              }`}
            >
              {autoGenerate ? (
                <>
                  <Pause className="w-2.5 h-2.5 animate-pulse" />
                  Activo
                </>
              ) : 'Pausado'}
            </button>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="flex justify-between text-[9px] text-slate-500 mb-0.5 font-bold uppercase font-mono">
                <span>Intervalo de tiempo</span>
                <span>cada {intervalSeconds}s</span>
              </div>
              <input
                type="range"
                min="15"
                max="120"
                step="5"
                value={intervalSeconds}
                onChange={(e) => setIntervalSeconds(parseInt(e.target.value))}
                disabled={autoGenerate}
                className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-blue-500 disabled:opacity-40"
              />
            </div>
          </div>

          {/* Progress bar when running */}
          {autoGenerate && (
            <div className="mt-2.5">
              <div className="flex justify-between text-[9px] text-amber-500/80 mb-1 font-mono uppercase font-bold">
                <span>Próximo pitch de ventas</span>
                <span>{timeLeft}s restantes</span>
              </div>
              <div className="w-full bg-slate-900 rounded-full h-1 overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-amber-500 to-orange-500 h-full transition-all duration-1000 ease-linear"
                  style={{ width: `${percentComplete}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Action triggers */}
        <button
          onClick={handleGeneratePitch}
          disabled={loading}
          className="w-full py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-blue-500/10 transition cursor-pointer uppercase"
        >
          {loading ? 'Generando frase...' : 'Generar Frase para Mantener Vivo el Live'}
          <Sparkles className="w-3.5 h-3.5 text-blue-200" />
        </button>

        {error && (
          <p className="mt-2 text-xs text-rose-400 text-center font-medium">
            {error}
          </p>
        )}

        {/* Pitch Feed list */}
        <div className="mt-4 space-y-2.5 max-h-[350px] overflow-y-auto pr-1">
          {pitches.length === 0 ? (
            <div className="text-center py-8 text-slate-500 bg-slate-950/40 rounded-lg border border-slate-900/60 p-4">
              <Flame className="w-6 h-6 mx-auto mb-2 opacity-20 text-amber-500" />
              <p className="text-xs font-bold text-slate-400">No hay frases guardadas en el guión.</p>
              <p className="text-[10px] text-slate-600 mt-1 leading-relaxed">Genera una frase para captar la atención de tu audiencia durante baches de silencio o momentos de baja interacción.</p>
            </div>
          ) : (
            pitches.map((p, index) => (
              <div 
                key={p.id} 
                className={`bg-slate-950/50 hover:bg-slate-950 border rounded-lg p-2.5 transition duration-150 relative group ${
                  index === 0 ? 'border-amber-500/30 bg-amber-500/[0.02]' : 'border-slate-850'
                }`}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded font-mono uppercase tracking-wider ${
                    index === 0 ? 'bg-amber-500/20 text-amber-400' : 'bg-slate-800 text-slate-400'
                  }`}>
                    {index === 0 ? 'RECIENTE' : `Hace poco`}
                  </span>
                  <span className="text-[9px] text-slate-500 font-mono">
                    {p.timestamp}
                  </span>
                </div>
                
                <p className="text-xs text-slate-200 font-semibold italic leading-relaxed pr-8">
                  "{p.pitch}"
                </p>

                <div className="absolute right-2 bottom-2 flex items-center gap-1 bg-slate-950/90 rounded border border-slate-800 p-0.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                  <button
                    onClick={() => onSpeak(p.pitch)}
                    className="p-1 hover:bg-slate-850 rounded text-slate-400 hover:text-white cursor-pointer"
                    title="Hablar"
                  >
                    <Play className="w-3 h-3 text-blue-400" />
                  </button>
                  <button
                    onClick={() => handleCopyPitch(p.id, p.pitch)}
                    className="p-1 hover:bg-slate-850 rounded text-slate-400 hover:text-white cursor-pointer"
                    title="Copiar"
                  >
                    {copiedPitchId === p.id ? (
                      <Check className="w-3 h-3 text-emerald-400" />
                    ) : (
                      <Copy className="w-3 h-3" />
                    )}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {pitches.length > 0 && (
        <div className="text-[9px] text-slate-600 border-t border-slate-850 pt-2.5 text-center mt-3 font-mono">
          [DATO] El copiloto evita repetir ideas previas para mantener el live dinámico.
        </div>
      )}
    </div>
  );
}
