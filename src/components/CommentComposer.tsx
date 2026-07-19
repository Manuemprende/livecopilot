import React, { useState, useEffect, useRef } from 'react';
import { Product, CommentLog, SellerTone } from '../types';
import { 
  MessageSquare, Sparkles, Volume2, Copy, Trash2, ShieldAlert, Check, 
  HelpCircle, Percent, ShieldCheck, DollarSign, Truck, Archive, Play, Square, Settings, VolumeX,
  Maximize2, Minimize2, Plus, Minus, X, Globe
} from 'lucide-react';

const POPULAR_CURRENCIES = [
  { code: 'CLP', name: 'Chile', flag: '🇨🇱' },
  { code: 'ARS', name: 'Argentina', flag: '🇦🇷' },
  { code: 'BRL', name: 'Brasil', flag: '🇧🇷' },
  { code: 'MXN', name: 'México', flag: '🇲🇽' },
  { code: 'COP', name: 'Colombia', flag: '🇨🇴' },
  { code: 'PEN', name: 'Perú', flag: '🇵🇪' },
  { code: 'USD', name: 'Dólar', flag: '🇺🇸' },
];

interface CommentComposerProps {
  activeProduct: Product;
  selectedTone: SellerTone;
  onChangeTone: (tone: SellerTone) => void;
  selectedPlatform: string;
  onChangePlatform: (platform: string) => void;
  onAddLog: (log: CommentLog) => void;
  comment: string;
  onChangeComment: (comment: string) => void;
  
  // Centralized TTS props
  voices: SpeechSynthesisVoice[];
  selectedVoiceName: string;
  onChangeVoiceName: (name: string) => void;
  rate: number;
  onChangeRate: (rate: number) => void;
  pitch: number;
  onChangePitch: (pitch: number) => void;
  isMuted: boolean;
  onChangeMuted: (muted: boolean) => void;
  isPlaying: boolean;
  onSpeak: (text: string) => void;
  onStopSpeak: () => void;
}

export default function CommentComposer({
  activeProduct,
  selectedTone,
  onChangeTone,
  selectedPlatform,
  onChangePlatform,
  onAddLog,
  comment,
  onChangeComment,
  
  voices,
  selectedVoiceName,
  onChangeVoiceName,
  rate,
  onChangeRate,
  pitch,
  onChangePitch,
  isMuted,
  onChangeMuted,
  isPlaying,
  onSpeak,
  onStopSpeak
}: CommentComposerProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestResponse, setLatestResponse] = useState<any | null>(null);
  const [copied, setCopied] = useState(false);

  // Local autoSpeak settings
  const [autoSpeak, setAutoSpeak] = useState(false);

  // States for enlarged view (Zoom Modals)
  const [isCommentZoomed, setIsCommentZoomed] = useState(false);
  const [isReplyZoomed, setIsReplyZoomed] = useState(false);
  const [commentFontSize, setCommentFontSize] = useState(28); // default 28px
  const [replyFontSize, setReplyFontSize] = useState(32);     // default 32px

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleGenerateResponse = async (quickType?: string) => {
    // If no comment is specified but a quick action is hit, provide a generic comment placeholder
    let activeComment = comment.trim();
    if (!activeComment && quickType) {
      activeComment = `Háblame sobre ${quickType}`;
    }

    if (!activeComment) return;

    setLoading(true);
    setError(null);
    setLatestResponse(null);

    try {
      const response = await fetch('/api/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product: activeProduct,
          comment: activeComment,
          tone: selectedTone,
          platform: selectedPlatform,
          quickPromptType: quickType
        })
      });

      const data = await response.json();
      if (data.success && data.data) {
        setLatestResponse(data.data);
        
        const newLog: CommentLog = {
          id: Math.random().toString(36).substring(7),
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
          comment: activeComment,
          intent: data.data.intent,
          action: data.data.action,
          reply: data.data.reply,
          confidence: data.data.confidence
        };

        onAddLog(newLog);

        // Auto play speech if enabled and action is 'answer'
        if (autoSpeak && data.data.action !== 'ignore') {
          // Add a tiny delay for natural rhythm
          setTimeout(() => {
            onSpeak(data.data.reply);
          }, 300);
        }
      } else {
        setError(data.error || 'Ocurrió un error al generar la respuesta.');
      }
    } catch (err) {
      setError('Error al comunicarse con el servidor de inteligencia artificial.');
    } finally {
      setLoading(false);
    }
  };

  const clearComposer = () => {
    onChangeComment('');
    setLatestResponse(null);
    setError(null);
  };

  // Intent badges mapper
  const getIntentBadge = (intent: string) => {
    const map: Record<string, { label: string; color: string }> = {
      price: { label: 'Precio', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
      shipping: { label: 'Envío', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
      stock: { label: 'Stock / Unidades', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
      trust: { label: 'Garantía / Confianza', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
      comparison: { label: 'Comparación', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
      buy_intent: { label: 'Intención de Compra', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
      objection: { label: 'Objeción', color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
      smalltalk: { label: 'Conversación', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
      spam: { label: 'Spam / Ignorar', color: 'bg-red-500/10 text-red-400 border-red-500/20' }
    };
    const item = map[intent] || { label: intent, color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' };
    return (
      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${item.color}`}>
        {item.label}
      </span>
    );
  };

  // Action badge mapper
  const getActionBadge = (action: string) => {
    const map: Record<string, { label: string; color: string }> = {
      answer: { label: 'Sugerencia: Responder', color: 'text-emerald-400 bg-emerald-500/10' },
      ignore: { label: 'Sugerencia: Ignorar comentario', color: 'text-rose-400 bg-rose-500/10 border border-rose-500/20' },
      close: { label: 'Sugerencia: Empujar cierre', color: 'text-indigo-400 bg-indigo-500/10' },
      ask_followup: { label: 'Sugerencia: Preguntar de vuelta', color: 'text-blue-400 bg-blue-500/10' },
      highlight_offer: { label: 'Sugerencia: Destacar oferta', color: 'text-amber-400 bg-amber-500/10' }
    };
    const item = map[action] || { label: action, color: 'text-slate-400 bg-slate-500/10' };
    return (
      <span className={`text-[11px] font-medium px-2 py-0.5 rounded ${item.color}`}>
        {item.label}
      </span>
    );
  };

  return (
    <div id="comment-composer" className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 border-b border-slate-800/60 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <MessageSquare className="w-4 h-4 text-blue-400" />
            Control de Comentarios
          </h2>

          <div className="flex items-center gap-2">
            {/* Platform selection */}
            <select
              id="platform-select"
              value={selectedPlatform}
              onChange={(e) => onChangePlatform(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-xs text-slate-300 rounded px-2 py-1 outline-none focus:border-blue-500/50 font-semibold"
            >
              <option value="TikTok Live">TikTok</option>
              <option value="Instagram Live">Instagram</option>
              <option value="Facebook Live">Facebook</option>
              <option value="Mercado Libre Live">Meli Live</option>
            </select>

            {/* Tone selector */}
            <select
              id="tone-select"
              value={selectedTone}
              onChange={(e) => onChangeTone(e.target.value as SellerTone)}
              className="bg-slate-800 border border-slate-700 text-xs text-blue-400 rounded px-2 py-1 outline-none focus:border-blue-500/50 font-bold capitalize"
            >
              <option value="entusiasta">🔥 Entusiasta</option>
              <option value="profesional">💼 Profesional</option>
              <option value="gracioso">🤣 Gracioso</option>
              <option value="urgente">🚨 Urgente</option>
              <option value="empatico">💖 Empático</option>
              <option value="directo">⚡ Directo</option>
            </select>
          </div>
        </div>

        {/* Comment input textarea */}
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-3 focus-within:border-blue-500/50 transition relative mb-3 group hover:border-slate-700">
          <textarea
            id="viewer-comment-input"
            value={comment}
            onClick={() => setIsCommentZoomed(true)}
            onChange={(e) => onChangeComment(e.target.value)}
            placeholder="Pega o escribe el comentario que hizo un espectador en tu transmisión..."
            rows={2}
            className="w-full bg-transparent text-xs text-slate-200 focus:outline-none resize-none placeholder-slate-600 cursor-pointer"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleGenerateResponse();
              }
            }}
            readOnly
          />
          <div className="absolute right-2.5 top-2.5">
            <button
              type="button"
              onClick={() => setIsCommentZoomed(true)}
              className="p-1 bg-slate-900 border border-slate-850 hover:border-slate-750 text-blue-400 rounded transition cursor-pointer flex items-center gap-1 text-[9px] font-extrabold uppercase tracking-wide shadow-sm"
              title="Ampliar y pegar texto en pantalla gigante"
            >
              <Maximize2 className="w-3 h-3" /> Ampliar
            </button>
          </div>
          <div className="flex justify-between items-center mt-2 pt-2 border-t border-slate-900/60">
            <span className="text-[10px] text-slate-500 font-mono">
              [ENTER] Generar respuesta
            </span>
            <div className="flex gap-1.5">
              {comment && (
                <button
                  onClick={clearComposer}
                  className="p-1 text-slate-400 hover:text-slate-200 rounded hover:bg-slate-900 transition cursor-pointer"
                  title="Limpiar"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
              <button
                onClick={() => handleGenerateResponse()}
                disabled={loading || !comment.trim()}
                className="px-3 py-1 bg-blue-600 hover:bg-blue-500 text-white rounded text-xs font-bold transition disabled:opacity-50 disabled:hover:bg-blue-600 flex items-center gap-1 cursor-pointer uppercase shadow-lg shadow-blue-500/20"
              >
                {loading ? 'Pensando...' : 'Preguntar Copiloto'}
                <Sparkles className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

        {/* Quick action buttons */}
        <div className="mt-3.5">
          <p className="text-[10px] uppercase font-bold tracking-widest text-slate-500 mb-2">Preset Acciones Rápidas</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <button
              onClick={() => handleGenerateResponse('precio')}
              disabled={loading}
              className="py-1.5 px-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition uppercase text-left"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span>Precio Info</span>
            </button>
            <button
              onClick={() => handleGenerateResponse('envío')}
              disabled={loading}
              className="py-1.5 px-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition uppercase text-left"
            >
              <Truck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Envío / Delivery</span>
            </button>
            <button
              onClick={() => handleGenerateResponse('stock')}
              disabled={loading}
              className="py-1.5 px-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition uppercase text-left"
            >
              <Archive className="w-3.5 h-3.5 text-amber-400" />
              <span>Stock / Escasez</span>
            </button>
            <button
              onClick={() => handleGenerateResponse('garantía')}
              disabled={loading}
              className="py-1.5 px-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition uppercase text-left"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
              <span>Garantía</span>
            </button>
            <button
              onClick={() => handleGenerateResponse('descuento')}
              disabled={loading}
              className="py-1.5 px-2.5 bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-400 hover:text-white rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition uppercase text-left"
            >
              <Percent className="w-3.5 h-3.5 text-purple-400" />
              <span>Cupón Descuento</span>
            </button>
            <button
              onClick={() => handleGenerateResponse('objeción')}
              disabled={loading}
              className="py-1.5 px-2.5 bg-amber-950/20 border border-amber-900/40 text-amber-500 hover:bg-amber-900/30 rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition uppercase text-left"
            >
              <HelpCircle className="w-3.5 h-3.5 text-amber-500" />
              <span>Objeción</span>
            </button>
            <button
              onClick={() => handleGenerateResponse('cierre')}
              disabled={loading}
              className="py-1.5 px-2.5 bg-green-950/20 border border-green-900/40 text-green-500 hover:bg-green-900/30 rounded text-[10px] font-bold flex items-center gap-1.5 cursor-pointer transition uppercase col-span-2 text-center justify-center"
            >
              <Sparkles className="w-3.5 h-3.5 text-green-400" />
              <span>Cerrar Venta Ahora</span>
            </button>
          </div>
        </div>

        {/* Suggested Response Display */}
        {latestResponse && (
          <div className="mt-4 bg-slate-900 border border-slate-800 rounded-xl p-4.5 shadow-2xl relative transition-all duration-300 animate-in fade-in-50">
            <div className="absolute -top-3 left-4 px-2.5 py-0.5 bg-indigo-600 rounded text-[9px] font-extrabold text-white uppercase tracking-wider">
              AI COPILOT SUGGESTION
            </div>
            
            <div className="flex items-center justify-between mb-2.5 mt-1.5">
              <div className="flex items-center gap-1.5">
                {getIntentBadge(latestResponse.intent)}
                {getActionBadge(latestResponse.action)}
              </div>
              <div className="text-[10px] text-slate-500 font-mono">
                CONFIDENCE: {(latestResponse.confidence * 100).toFixed(0)}%
              </div>
            </div>

            <div
              onClick={() => setIsReplyZoomed(true)}
              className="text-white text-base font-medium leading-relaxed mb-3 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60 hover:border-blue-500/50 cursor-pointer transition relative group"
              title="Haz clic para ver esta respuesta en PANTALLA GIGANTE"
            >
              "{latestResponse.reply}"
              <span className="absolute right-2 bottom-2 text-[9px] text-slate-400 bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition duration-150 uppercase font-extrabold flex items-center gap-1">
                <Maximize2 className="w-2.5 h-2.5" /> Ver Gigante
              </span>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-850">
              <span className="text-[10px] text-blue-400 font-mono flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                SUGERIDO PARA DECIR EN MICRÓFONO
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onSpeak(latestResponse.reply)}
                  disabled={isPlaying}
                  className="px-2.5 py-1 bg-indigo-600 hover:bg-indigo-500 text-white rounded text-xs font-bold flex items-center gap-1 cursor-pointer transition disabled:opacity-50"
                  title="Reproducir voz"
                >
                  <Play className="w-3.5 h-3.5" />
                  Hablar
                </button>
                {isPlaying && (
                  <button
                    onClick={onStopSpeak}
                    className="p-1 bg-rose-950 hover:bg-rose-900 text-rose-300 rounded border border-rose-800 cursor-pointer"
                    title="Detener voz"
                  >
                    <Square className="w-3.5 h-3.5" />
                  </button>
                )}
                <button
                  onClick={() => handleCopy(latestResponse.reply)}
                  className="px-2.5 py-1 bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-300 rounded text-xs font-bold flex items-center gap-1 cursor-pointer transition"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Copiado' : 'Copiar'}
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 bg-rose-950/20 border border-rose-900/50 p-3 rounded-lg text-rose-300 text-xs flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">Error del Copiloto:</span> {error}
            </div>
          </div>
        )}
      </div>

      {/* Voice Synthesizer Controls */}
      <div className="mt-4 border-t border-slate-800 pt-3">
        <div className="flex items-center justify-between mb-2">
          <span className="text-[10px] font-bold text-slate-500 flex items-center gap-1.5 uppercase tracking-wider">
            <Settings className="w-3.5 h-3.5 text-blue-400" />
            Configuración de Voz Local (TTS)
          </span>
          <div className="flex items-center gap-3">
            <label className="flex items-center gap-1.5 text-xs text-slate-400 cursor-pointer text-[11px]">
              <input
                type="checkbox"
                checked={autoSpeak}
                onChange={(e) => setAutoSpeak(e.target.checked)}
                className="rounded border-slate-700 bg-slate-950 text-blue-600 focus:ring-blue-500 focus:ring-offset-slate-900"
              />
              Auto-leer
            </label>
            <button
              onClick={() => onChangeMuted(!isMuted)}
              className={`p-1.5 rounded transition cursor-pointer ${isMuted ? 'bg-rose-950 text-rose-400 border border-rose-800' : 'bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200'}`}
              title={isMuted ? "Desactivar silencio" : "Silenciar"}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {voices.length > 0 ? (
          <div className="space-y-2.5">
            <div>
              <select
                id="voice-select"
                value={selectedVoiceName}
                onChange={(e) => onChangeVoiceName(e.target.value)}
                className="w-full bg-slate-950 text-xs text-slate-300 border border-slate-800 rounded px-2 py-1.5 focus:outline-none focus:border-blue-500/50 cursor-pointer font-medium"
              >
                {voices.map((voice) => (
                  <option key={voice.name} value={voice.name}>
                    {voice.name} ({voice.lang}) {voice.name.toLowerCase().includes('sabina') ? '✨ RECOMENDADA' : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <div className="flex justify-between text-[9px] text-slate-500 mb-0.5 font-bold uppercase font-mono">
                  <span>Velocidad</span>
                  <span>{rate.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  id="voice-rate"
                  min="0.5"
                  max="2.0"
                  step="0.1"
                  value={rate}
                  onChange={(e) => onChangeRate(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
              <div>
                <div className="flex justify-between text-[9px] text-slate-500 mb-0.5 font-bold uppercase font-mono">
                  <span>Tono de voz</span>
                  <span>{pitch.toFixed(1)}x</span>
                </div>
                <input
                  type="range"
                  id="voice-pitch"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={pitch}
                  onChange={(e) => onChangePitch(parseFloat(e.target.value))}
                  className="w-full h-1 bg-slate-850 rounded-lg appearance-none cursor-pointer accent-blue-500"
                />
              </div>
            </div>

            {/* Premium voice tip addressing the "voz super ordinaria" concern directly */}
            <div className="mt-2 bg-slate-950/50 border border-slate-850/80 rounded p-2 text-[10px] text-slate-400 leading-normal">
              <span className="text-amber-400 font-bold uppercase tracking-wide block mb-0.5">💡 ¿La voz suena robótica u ordinaria?</span>
              Este sistema utiliza el motor de voz nativo de tu computadora o celular. Para escuchar la voz ultra-natural <strong className="text-slate-200">"Sabina" o "Helena" (de Microsoft)</strong> o las voces <strong className="text-slate-200">"Google Español"</strong>:
              <ul className="list-disc pl-3.5 mt-1 space-y-0.5 text-slate-500">
                <li>En <strong className="text-slate-400">Windows/Chrome</strong>: Ve a Configuración de Windows &gt; Accesibilidad &gt; Voz, e instala el paquete de voz en Español (España) de Microsoft.</li>
                <li>En <strong className="text-slate-400">Android/iOS</strong>: Ve a Ajustes de Accesibilidad &gt; Síntesis de voz &gt; Motor preferido (selecciona Servicios de Voz de Google).</li>
              </ul>
            </div>
          </div>
        ) : (
          <p className="text-[10px] text-slate-500">
            Soporte de voz SpeechSynthesis no disponible o cargando voces del sistema...
          </p>
        )}
      </div>

      {/* GIANT COMMENT COMPOSER MODAL */}
      {isCommentZoomed && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[9999] flex flex-col p-6 animate-in fade-in zoom-in duration-200 overflow-y-auto">
          <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-indigo-600/10 text-indigo-400 rounded-lg border border-indigo-500/20">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                    Entrada de Comentarios en Pantalla Gigante
                  </h3>
                  <p className="text-xs text-slate-400">Pega o escribe comentarios aquí. El tamaño de letra es ideal para verlo mientras transmites.</p>
                </div>
              </div>

              {/* Font controls and Close button */}
              <div className="flex items-center gap-3">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase px-1">Letra:</span>
                  <button
                    type="button"
                    onClick={() => setCommentFontSize(prev => Math.max(16, prev - 4))}
                    className="p-1 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded cursor-pointer transition border border-slate-800"
                    title="Reducir letra"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono font-bold text-blue-400 min-w-[2.5rem] text-center">{commentFontSize}px</span>
                  <button
                    type="button"
                    onClick={() => setCommentFontSize(prev => Math.min(72, prev + 4))}
                    className="p-1 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded cursor-pointer transition border border-slate-800"
                    title="Aumentar letra"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCommentZoomed(false)}
                  className="p-2 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg cursor-pointer transition flex items-center gap-1 font-bold text-xs uppercase"
                >
                  <X className="w-4 h-4" /> Cerrar
                </button>
              </div>
            </div>

            {/* Quick Countries / Currencies helper pills */}
            <div className="mb-4 bg-slate-900 p-4 border border-slate-800 rounded-xl">
              <span className="text-xs font-extrabold text-blue-400 uppercase tracking-widest block mb-2 flex items-center gap-1.5">
                <Globe className="w-4 h-4" /> Insertar Moneda o País (Haz clic para agregar al comentario)
              </span>
              <div className="flex flex-wrap gap-2">
                {POPULAR_CURRENCIES.map((country) => (
                  <button
                    key={country.code}
                    type="button"
                    onClick={() => {
                      // Insert at the end or current text
                      onChangeComment(comment + (comment ? " " : "") + `${country.code} (${country.flag})`);
                    }}
                    className="py-2 px-3 bg-slate-950 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 text-slate-200 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span className="text-base">{country.flag}</span>
                    <span>{country.code}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Giant Textarea */}
            <div className="flex-1 flex flex-col mb-4">
              <textarea
                value={comment}
                onChange={(e) => onChangeComment(e.target.value)}
                placeholder="Escribe o pega el comentario aquí... (Usa Ctrl+V o Cmd+V para pegar)"
                className="w-full flex-1 bg-slate-900 border-2 border-slate-800 focus:border-blue-500 rounded-xl p-6 text-white focus:outline-none resize-none placeholder-slate-700 leading-relaxed font-medium"
                style={{ fontSize: `${commentFontSize}px` }}
                autoFocus
              />
            </div>

            {/* Footer with actions */}
            <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
              <div className="flex gap-2">
                {comment && (
                  <button
                    type="button"
                    onClick={clearComposer}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 uppercase border border-slate-800"
                  >
                    <Trash2 className="w-4 h-4 text-rose-400" /> Limpiar
                  </button>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      const text = await navigator.clipboard.readText();
                      if (text) onChangeComment(text);
                    } catch (err) {
                      // Fallback warning if browser blocked it
                      alert("Usa Ctrl+V o Cmd+V directamente en el cuadro de texto.");
                    }
                  }}
                  className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-blue-400 rounded-lg text-xs font-bold transition cursor-pointer flex items-center gap-1 uppercase border border-slate-800"
                  title="Pegar desde portapapeles"
                >
                  Pegar Portapapeles
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setIsCommentZoomed(false);
                  handleGenerateResponse();
                }}
                disabled={loading || !comment.trim()}
                className="px-8 py-4 bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white rounded-xl font-extrabold text-sm uppercase tracking-widest transition shadow-xl shadow-blue-600/20 cursor-pointer flex items-center gap-2"
              >
                {loading ? 'Procesando...' : 'Preguntar al Copiloto AI'}
                <Sparkles className="w-4 h-4" />
              </button>
            </div>

          </div>
        </div>
      )}

      {/* GIANT REPLY READER MODAL */}
      {isReplyZoomed && latestResponse && (
        <div className="fixed inset-0 bg-slate-950/95 backdrop-blur-md z-[9999] flex flex-col p-6 animate-in fade-in zoom-in duration-200 overflow-y-auto">
          <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-600/10 text-emerald-400 rounded-lg border border-emerald-500/20 animate-pulse">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                    Respuesta Sugerida para decir en Micrófono
                  </h3>
                  <p className="text-xs text-slate-400">Lectura gigante ultra-legible para transmisiones en vivo sin forzar la vista.</p>
                </div>
              </div>

              {/* Font controls and Close button */}
              <div className="flex items-center gap-3">
                <div className="bg-slate-900 border border-slate-800 rounded-lg p-1.5 flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-500 uppercase px-1">Letra:</span>
                  <button
                    type="button"
                    onClick={() => setReplyFontSize(prev => Math.max(18, prev - 4))}
                    className="p-1 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded cursor-pointer transition border border-slate-800"
                    title="Reducir letra"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="text-xs font-mono font-bold text-blue-400 min-w-[2.5rem] text-center">{replyFontSize}px</span>
                  <button
                    type="button"
                    onClick={() => setReplyFontSize(prev => Math.min(96, prev + 4))}
                    className="p-1 bg-slate-950 hover:bg-slate-800 text-slate-300 rounded cursor-pointer transition border border-slate-800"
                    title="Aumentar letra"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsReplyZoomed(false)}
                  className="p-2 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-lg cursor-pointer transition flex items-center gap-1 font-bold text-xs uppercase"
                >
                  <X className="w-4 h-4" /> Cerrar
                </button>
              </div>
            </div>

            {/* Giant response container */}
            <div className="flex-1 bg-slate-900/60 border border-slate-800/80 rounded-2xl p-8 flex items-center justify-center text-center mb-6 overflow-y-auto">
              <p 
                className="text-white font-bold leading-normal tracking-wide max-w-3xl"
                style={{ fontSize: `${replyFontSize}px` }}
              >
                "{latestResponse.reply}"
              </p>
            </div>

            {/* Footer with actions */}
            <div className="border-t border-slate-800 pt-4 flex items-center justify-between">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(latestResponse.reply)}
                  className="px-6 py-3 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 rounded-xl text-xs font-extrabold transition cursor-pointer flex items-center gap-2 uppercase"
                >
                  <Copy className="w-4 h-4 text-blue-400" />
                  {copied ? '¡Copiado!' : 'Copiar Texto'}
                </button>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onSpeak(latestResponse.reply)}
                  disabled={isPlaying}
                  className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-extrabold text-xs transition cursor-pointer flex items-center gap-2 uppercase shadow-xl shadow-indigo-600/10"
                >
                  <Play className="w-4 h-4" />
                  Hablar en voz alta
                </button>
                {isPlaying && (
                  <button
                    type="button"
                    onClick={onStopSpeak}
                    className="px-4 py-3 bg-rose-950 hover:bg-rose-900 border border-rose-800 text-rose-300 rounded-xl font-extrabold text-xs transition cursor-pointer flex items-center gap-1 uppercase"
                  >
                    <Square className="w-4 h-4" />
                    Detener
                  </button>
                )}
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
