import React, { useState, useEffect, useRef } from 'react';
import ProductPanel, { DEMO_PRODUCT } from './components/ProductPanel';
import CommentComposer from './components/CommentComposer';
import SessionHistory from './components/SessionHistory';
import PitchPanel from './components/PitchPanel';
import LiveFeedSimulator from './components/LiveFeedSimulator';
import LiveCameraViewer from './components/LiveCameraViewer';
import OBSConnectionPanel from './components/OBSConnectionPanel';
import { Product, CommentLog, SellerTone, PitchLog } from './types';
import { 
  Flame, Radio, RotateCcw, HelpCircle, Laptop, Settings, ExternalLink, 
  HelpCircle as HelpIcon, Play, Square, Volume2, Sparkles, MessageCircle, AlertTriangle 
} from 'lucide-react';

export default function App() {
  // Load initial states from LocalStorage or fallback to defaults
  const [activeProduct, setActiveProduct] = useState<Product>(() => {
    const saved = localStorage.getItem('live_copilot_product');
    return saved ? JSON.parse(saved) : DEMO_PRODUCT;
  });

  const [logs, setLogs] = useState<CommentLog[]>(() => {
    const saved = localStorage.getItem('live_copilot_logs');
    return saved ? JSON.parse(saved) : [];
  });

  const [pitches, setPitches] = useState<PitchLog[]>(() => {
    const saved = localStorage.getItem('live_copilot_pitches');
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedTone, setSelectedTone] = useState<SellerTone>(() => {
    return (localStorage.getItem('live_copilot_tone') as SellerTone) || 'entusiasta';
  });

  const [selectedPlatform, setSelectedPlatform] = useState<string>(() => {
    return localStorage.getItem('live_copilot_platform') || 'TikTok Live';
  });

  const [comment, setComment] = useState('');
  const [activeTab, setActiveTab] = useState<'cockpit' | 'simulator' | 'obs'>('cockpit');

  // TTS configurations centralized in App to share across components
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceName, setSelectedVoiceName] = useState<string>('');
  const [rate, setRate] = useState(1.1);
  const [pitch, setPitch] = useState(1.0);
  const [isMuted, setIsMuted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  // Synchronize state changes to LocalStorage
  useEffect(() => {
    localStorage.setItem('live_copilot_product', JSON.stringify(activeProduct));
  }, [activeProduct]);

  useEffect(() => {
    localStorage.setItem('live_copilot_logs', JSON.stringify(logs));
  }, [logs]);

  useEffect(() => {
    localStorage.setItem('live_copilot_pitches', JSON.stringify(pitches));
  }, [pitches]);

  useEffect(() => {
    localStorage.setItem('live_copilot_tone', selectedTone);
  }, [selectedTone]);

  useEffect(() => {
    localStorage.setItem('live_copilot_platform', selectedPlatform);
  }, [selectedPlatform]);

  // Load Speech Voices
  useEffect(() => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      const updateVoices = () => {
        const availableVoices = window.speechSynthesis.getVoices();
        const spanish = availableVoices.filter(v => v.lang.toLowerCase().includes('es'));
        setVoices(spanish.length > 0 ? spanish : availableVoices);
        
        if (spanish.length > 0 && !selectedVoiceName) {
          const defaultSpanish = spanish.find(v => v.name.toLowerCase().includes('sabina')) || 
                                 spanish.find(v => v.name.toLowerCase().includes('google') || v.name.toLowerCase().includes('mexico') || v.name.toLowerCase().includes('helena')) || 
                                 spanish[0];
          setSelectedVoiceName(defaultSpanish.name);
        } else if (availableVoices.length > 0 && !selectedVoiceName) {
          setSelectedVoiceName(availableVoices[0].name);
        }
      };
      
      updateVoices();
      if (window.speechSynthesis.onvoiceschanged !== undefined) {
        window.speechSynthesis.onvoiceschanged = updateVoices;
      }
    }
  }, []);

  // Shared voice synthesis player
  const handleSpeak = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window) || isMuted) return;

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    
    const selectedVoice = window.speechSynthesis.getVoices().find(v => v.name === selectedVoiceName);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    
    utterance.rate = rate;
    utterance.pitch = pitch;

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);

    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeak = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  // Log handlers
  const handleAddLog = (newLog: CommentLog) => {
    setLogs((prev) => [newLog, ...prev]);
  };

  const handleClearLogs = () => {
    if (confirm('¿Estás seguro de que deseas vaciar el historial de interacciones de este live?')) {
      setLogs([]);
    }
  };

  const handleDeleteLog = (id: string) => {
    setLogs((prev) => prev.filter(log => log.id !== id));
  };

  // Pitch handlers
  const handleAddPitch = (newPitch: PitchLog) => {
    setPitches((prev) => [newPitch, ...prev]);
  };

  const handleClearPitches = () => {
    if (confirm('¿Estás seguro de que deseas vaciar las frases del guión continuo?')) {
      setPitches([]);
    }
  };

  // Global reset for a new live show
  const handleResetSession = () => {
    if (confirm('¿Deseas reiniciar toda la cabina para un nuevo Live de ventas? Esto restablecerá el producto, historial y guiones.')) {
      setActiveProduct(DEMO_PRODUCT);
      setLogs([]);
      setPitches([]);
      setSelectedTone('entusiasta');
      setSelectedPlatform('TikTok Live');
      handleStopSpeak();
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col font-sans selection:bg-blue-500/30 selection:text-blue-200 select-none">
      
      {/* Glow effects in background */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-blue-900/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-indigo-900/5 rounded-full blur-[120px] pointer-events-none" />

      {/* Top Header Controls Bar */}
      <header className="h-14 border-b border-slate-800/80 bg-slate-950/80 backdrop-blur-md flex items-center justify-between px-6 shrink-0 sticky top-0 z-50">
        <div className="w-full max-w-[1600px] mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & LIVE Badge */}
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2.5">
              <div className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              <span className="font-extrabold tracking-widest text-white uppercase text-xs">
                LIVE COPILOT v1.0
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800 hidden sm:block"></div>
            <div className="hidden sm:flex gap-2">
              <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 rounded text-[9px] font-mono text-emerald-400 font-bold uppercase tracking-wider">
                STATUS: STREAMING
              </span>
              <span className="px-2 py-0.5 bg-blue-500/10 border border-blue-500/20 rounded text-[9px] font-mono text-blue-400 font-bold uppercase tracking-wider">
                TONE: {selectedTone}
              </span>
            </div>
          </div>

          {/* Prompt warning about local speech Synthesis */}
          <div className="hidden lg:flex items-center gap-2 bg-slate-900 border border-slate-850 px-3 py-1 rounded text-slate-400 text-xs">
            <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
            <span className="text-[11px] font-medium">Cabina de alta densidad optimizada para venta en vivo</span>
          </div>

          {/* Header Action Controls */}
          <div className="flex items-center gap-3">
            {/* Reset button */}
            <button
              onClick={handleResetSession}
              className="px-2.5 py-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-xs font-bold rounded shadow-sm transition cursor-pointer flex items-center gap-1.5 uppercase"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-400" />
              Nueva Sesión
            </button>
            
            {/* Quick volume visualizer */}
            {isPlaying && (
              <div className="flex items-center gap-1 bg-blue-950/40 border border-blue-900/30 px-2.5 py-1 rounded text-blue-400 text-xs animate-pulse">
                <Volume2 className="w-3.5 h-3.5 text-blue-400" />
                <span className="font-mono text-[9px] font-bold uppercase tracking-wider">AUDIO ON</span>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* Dynamic Navigation Tabs */}
      <div className="max-w-[1600px] w-full mx-auto px-4 mt-3 flex border-b border-slate-800/60 sticky top-14 bg-slate-950/80 backdrop-blur-md z-40">
        <button
          onClick={() => setActiveTab('cockpit')}
          className={`px-4 py-2 border-b-2 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'cockpit'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Laptop className="w-3.5 h-3.5" />
          Cabina Central de Control
        </button>
        <button
          onClick={() => setActiveTab('simulator')}
          className={`px-4 py-2 border-b-2 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'simulator'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Radio className="w-3.5 h-3.5 animate-pulse text-rose-500" />
          Simulador Stream en Vivo
        </button>
        <button
          onClick={() => setActiveTab('obs')}
          className={`px-4 py-2 border-b-2 text-[10px] font-bold uppercase tracking-wider transition cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'obs'
              ? 'border-blue-500 text-blue-400'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          Anclaje OBS & Studio
        </button>
      </div>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 py-4 z-10">
        
        {activeTab === 'cockpit' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4.5">
            {/* Left Column: Product Settings & Details (col-span-3) */}
            <section className="lg:col-span-3 flex flex-col gap-4.5">
              <ProductPanel 
                activeProduct={activeProduct} 
                onChangeProduct={setActiveProduct} 
              />
              
              {/* Helpful Tips widget */}
              <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl text-xs text-slate-400 shadow-md animate-in fade-in duration-300">
                <h3 className="font-bold text-slate-300 mb-2 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                  <Laptop className="w-4 h-4 text-blue-400" />
                  ¿Cómo usar en tu Live?
                </h3>
                <ol className="list-decimal list-inside space-y-1.5 pl-0.5 text-slate-400 text-xs leading-relaxed">
                  <li>Carga el producto que estás mostrando.</li>
                  <li>Cuando un usuario pregunte en el chat, pega su comentario en el panel central.</li>
                  <li>Usa los botones rápidos para enfocar la respuesta de forma inmediata.</li>
                  <li>Habla la respuesta sugerida o reprodúcela con la voz sintética local.</li>
                  <li>Genera pitches cuando el chat esté silencioso para mantener las ventas vivas.</li>
                </ol>
              </div>
            </section>

            {/* Center Column: Interactive Commentary Responder & Voice (col-span-5) */}
            <section className="lg:col-span-5 flex flex-col">
              <CommentComposer 
                activeProduct={activeProduct}
                selectedTone={selectedTone}
                onChangeTone={setSelectedTone}
                selectedPlatform={selectedPlatform}
                onChangePlatform={setSelectedPlatform}
                onAddLog={handleAddLog}
                comment={comment}
                onChangeComment={setComment}
                voices={voices}
                selectedVoiceName={selectedVoiceName}
                onChangeVoiceName={setSelectedVoiceName}
                rate={rate}
                onChangeRate={setRate}
                pitch={pitch}
                onChangePitch={setPitch}
                isMuted={isMuted}
                onChangeMuted={setIsMuted}
                isPlaying={isPlaying}
                onSpeak={handleSpeak}
                onStopSpeak={handleStopSpeak}
              />
            </section>

            {/* Right Column: Pitch continuo & Historial (col-span-4) */}
            <section className="lg:col-span-4 flex flex-col gap-5">
              <div className="grid grid-cols-1 gap-5 flex-1">
                <PitchPanel 
                  activeProduct={activeProduct}
                  selectedTone={selectedTone}
                  selectedPlatform={selectedPlatform}
                  pitches={pitches}
                  onAddPitch={handleAddPitch}
                  onClearPitches={handleClearPitches}
                  onSpeak={handleSpeak}
                />

                <SessionHistory 
                  logs={logs}
                  onClearLogs={handleClearLogs}
                  onDeleteLog={handleDeleteLog}
                  onSpeak={handleSpeak}
                />
              </div>
            </section>
          </div>
        )}

        {activeTab === 'simulator' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4.5 animate-in fade-in duration-300">
            {/* Left Side: Video Camera overlay view (col-span-4) */}
            <section className="lg:col-span-4 flex flex-col">
              <LiveCameraViewer 
                activeProduct={activeProduct}
                selectedPlatform={selectedPlatform}
              />
            </section>

            {/* Center Side: Feed Simulator (col-span-5) */}
            <section className="lg:col-span-5 flex flex-col">
              <LiveFeedSimulator 
                activeProduct={activeProduct}
                selectedPlatform={selectedPlatform}
                onSelectComment={(commentText) => {
                  setComment(commentText);
                  setActiveTab('cockpit');
                }}
              />
            </section>

            {/* Right Side: Mini History Log (col-span-3) */}
            <section className="lg:col-span-3 flex flex-col gap-4">
              <div className="bg-slate-900/40 border border-slate-850 p-4 rounded-xl text-xs text-slate-400 shadow-md">
                <h3 className="font-bold text-slate-300 mb-2 flex items-center gap-1.5 uppercase tracking-wider text-[10px]">
                  <Sparkles className="w-4 h-4 text-blue-400" />
                  ¿Cómo Probar el Sistema?
                </h3>
                <ul className="list-disc list-inside space-y-1.5 pl-0.5 text-slate-400 text-xs leading-relaxed font-semibold">
                  <li>El panel central simula comentarios entrantes de tu transmisión real.</li>
                  <li>Pasa el cursor sobre un comentario y haz clic en <strong>Responder</strong>.</li>
                  <li>Esto transferirá el comentario a la Cabina Central de Control para que la IA genere la sugerencia de venta.</li>
                  <li><strong>Oído Manos Libres:</strong> Conéctate auriculares Bluetooth en tu teléfono o tableta para escuchar el susurro automático en vivo.</li>
                </ul>
              </div>

              <SessionHistory 
                logs={logs}
                onClearLogs={handleClearLogs}
                onDeleteLog={handleDeleteLog}
                onSpeak={handleSpeak}
              />
            </section>
          </div>
        )}

        {activeTab === 'obs' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4.5 animate-in fade-in duration-300">
            <section className="lg:col-span-8 lg:col-start-3">
              <OBSConnectionPanel />
            </section>
          </div>
        )}

      </main>

      {/* Footer bar */}
      <footer className="border-t border-slate-900 bg-slate-950/30 py-4 mt-auto">
        <div className="max-w-[1600px] mx-auto px-5 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-3">
          <div>
            AI Live Commerce Copilot v1.0.0 • Hecho para Lives de Ventas Interactivos
          </div>
          <div className="flex items-center gap-4">
            <span>Privacidad local: No guardamos transmisiones en servidores externos</span>
            <span className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            <a 
              href="https://github.com" 
              target="_blank" 
              referrerPolicy="no-referrer"
              className="hover:text-slate-300 transition flex items-center gap-1"
            >
              Documentación <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </footer>

    </div>
  );
}
