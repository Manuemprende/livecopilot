import React, { useState, useEffect, useRef } from 'react';
import { CommentLog, Product } from '../types';
import { 
  Users, Heart, Share2, Play, AlertCircle, MessageSquare, 
  Smartphone, Shield, Check, Copy, ArrowRight, Video, Radio, Sparkles
} from 'lucide-react';

interface LiveFeedSimulatorProps {
  activeProduct: Product;
  onSelectComment: (commentText: string) => void;
  selectedPlatform: string;
}

interface MockViewer {
  username: string;
  avatarColor: string;
  badge?: string;
}

const VIEWERS_POOL: MockViewer[] = [
  { username: "sofia_travels", avatarColor: "bg-pink-500", badge: "Moderador" },
  { username: "diego_tech", avatarColor: "bg-blue-500", badge: "Comprador Frecuente" },
  { username: "carla.perez", avatarColor: "bg-purple-500" },
  { username: "juan_biker", avatarColor: "bg-emerald-500" },
  { username: "mateo_vargas", avatarColor: "bg-amber-500", badge: "Fan Destacado" },
  { username: "lucia_ok", avatarColor: "bg-rose-500" },
  { username: "marcos_arg", avatarColor: "bg-indigo-500" },
  { username: "gaby_deco", avatarColor: "bg-teal-500" },
  { username: "fer_racing", avatarColor: "bg-red-500" },
  { username: "ana_fitness", avatarColor: "bg-cyan-500", badge: "Comprador Frecuente" }
];

export default function LiveFeedSimulator({
  activeProduct,
  onSelectComment,
  selectedPlatform
}: LiveFeedSimulatorProps) {
  const [messages, setMessages] = useState<Array<{
    id: string;
    username: string;
    avatarColor: string;
    badge?: string;
    text: string;
    timestamp: string;
    type: 'comment' | 'system';
    systemType?: 'like' | 'share' | 'gift';
  }>>([]);

  const [viewerCount, setViewerCount] = useState(1420);
  const [likesCount, setLikesCount] = useState(8420);
  const [sharesCount, setSharesCount] = useState(245);
  const [isSimulating, setIsSimulating] = useState(true);
  const [copiedText, setCopiedText] = useState<string | null>(null);

  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Generate a realistic mock comment based on active product
  const generateRealisticComment = (product: Product, viewer: MockViewer) => {
    const templates = [
      `¿Cuánto cuesta el ${product.title.split(' ')[0]} con envío?`,
      `¿Hacen envíos gratis a mi provincia?`,
      `Hola! ¿Tienen stock de ${product.title.split(' ')[0]} hoy?`,
      `¿Sirve para el celular que uso yo?`,
      `¿Qué garantía tiene si falla?`,
      `¿Tiene descuento exclusivo de live?`,
      `¿Se la banca de verdad en calles de tierra?`,
      `¿Cuánto sale en total?`,
      `¿Cómo hago para comprar con el descuento?`,
      `¿Es de aluminio de verdad?`,
      `Hola!! ¿Sigue disponible la oferta del live?`,
      `¿Viene con las placas magnéticas incluidas?`
    ];
    return templates[Math.floor(Math.random() * templates.length)];
  };

  // Add automatic scrolling to bottom of feed locally inside the scroll container
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Initial feed messages
  useEffect(() => {
    const initial = Array.from({ length: 4 }).map((_, i) => {
      const viewer = VIEWERS_POOL[Math.floor(Math.random() * VIEWERS_POOL.length)];
      return {
        id: `init-${i}-${Math.random()}`,
        username: viewer.username,
        avatarColor: viewer.avatarColor,
        badge: viewer.badge,
        text: generateRealisticComment(activeProduct, viewer),
        timestamp: new Date(Date.now() - (4 - i) * 15000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        type: 'comment' as const
      };
    });
    setMessages(initial);
  }, [activeProduct]);

  // Simulating the live feed in real-time
  useEffect(() => {
    if (!isSimulating) return;

    const interval = setInterval(() => {
      // Randomly update viewer and likes counts slightly
      setViewerCount(prev => Math.max(100, prev + Math.floor(Math.random() * 21) - 10));
      setLikesCount(prev => prev + Math.floor(Math.random() * 8) + 1);
      
      const rand = Math.random();
      
      if (rand < 0.6) {
        // Add a new spectator comment
        const viewer = VIEWERS_POOL[Math.floor(Math.random() * VIEWERS_POOL.length)];
        const text = generateRealisticComment(activeProduct, viewer);
        
        setMessages(prev => [
          ...prev.slice(-30), // keep last 30 messages
          {
            id: Math.random().toString(36).substring(7),
            username: viewer.username,
            avatarColor: viewer.avatarColor,
            badge: viewer.badge,
            text,
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            type: 'comment'
          }
        ]);
      } else if (rand < 0.8) {
        // Add a system event (like or share)
        const viewer = VIEWERS_POOL[Math.floor(Math.random() * VIEWERS_POOL.length)];
        const systemType = Math.random() > 0.5 ? 'like' as const : 'share' as const;
        
        if (systemType === 'share') {
          setSharesCount(prev => prev + 1);
        }

        setMessages(prev => [
          ...prev.slice(-30),
          {
            id: Math.random().toString(36).substring(7),
            username: viewer.username,
            avatarColor: viewer.avatarColor,
            badge: viewer.badge,
            text: systemType === 'like' ? "le dio me gusta al live" : "compartió la transmisión",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            type: 'system',
            systemType
          }
        ]);
      } else {
        // Simulated Gift
        const viewer = VIEWERS_POOL[Math.floor(Math.random() * VIEWERS_POOL.length)];
        setMessages(prev => [
          ...prev.slice(-30),
          {
            id: Math.random().toString(36).substring(7),
            username: viewer.username,
            avatarColor: viewer.avatarColor,
            badge: viewer.badge,
            text: "envió una Rosa 🌹",
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            type: 'system',
            systemType: 'gift'
          }
        ]);
      }
    }, 7000); // add event every 7 seconds

    return () => clearInterval(interval);
  }, [isSimulating, activeProduct]);

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(text);
    setTimeout(() => setCopiedText(null), 1500);
  };

  return (
    <div id="live-feed-simulator" className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-[520px] justify-between">
      <div>
        {/* Header containing real-time stream state info */}
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
            </span>
            <span className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Simulador {selectedPlatform.replace(' Live', '')}
            </span>
          </div>

          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className={`text-[9px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wider border cursor-pointer transition-all ${
              isSimulating 
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                : 'bg-slate-800 text-slate-500 border-slate-700'
            }`}
          >
            {isSimulating ? 'SIMULANDO LIVE' : 'CONEXIÓN PAUSADA'}
          </button>
        </div>

        {/* Dashboard Live Metrics */}
        <div className="grid grid-cols-3 gap-2 bg-slate-950/80 p-2.5 rounded-lg border border-slate-850/80 mb-3">
          <div className="flex flex-col items-center justify-center p-1 bg-slate-900/30 rounded border border-slate-900">
            <div className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-blue-400" />
              <span className="text-xs font-extrabold text-white font-mono">{viewerCount}</span>
            </div>
            <span className="text-[8px] uppercase font-bold text-slate-500 font-mono tracking-wider mt-0.5">En Vivo</span>
          </div>
          
          <div className="flex flex-col items-center justify-center p-1 bg-slate-900/30 rounded border border-slate-900">
            <div className="flex items-center gap-1.5">
              <Heart className="w-3.5 h-3.5 text-rose-500 animate-pulse" />
              <span className="text-xs font-extrabold text-white font-mono">{(likesCount / 1000).toFixed(1)}k</span>
            </div>
            <span className="text-[8px] uppercase font-bold text-slate-500 font-mono tracking-wider mt-0.5">Me Gusta</span>
          </div>

          <div className="flex flex-col items-center justify-center p-1 bg-slate-900/30 rounded border border-slate-900">
            <div className="flex items-center gap-1.5">
              <Share2 className="w-3.5 h-3.5 text-emerald-400" />
              <span className="text-xs font-extrabold text-white font-mono">{sharesCount}</span>
            </div>
            <span className="text-[8px] uppercase font-bold text-slate-500 font-mono tracking-wider mt-0.5">Compartidos</span>
          </div>
        </div>

        {/* Chat Feed */}
        <div ref={chatContainerRef} className="bg-slate-950/60 rounded-xl border border-slate-850/80 h-[300px] overflow-y-auto p-3 space-y-2.5 relative flex flex-col justify-start">
          
          {/* Overlay to explain what this represents */}
          <div className="text-center text-[9px] text-slate-500 uppercase tracking-widest font-mono border-b border-slate-900/60 pb-1.5">
            FLUJO DE COMENTARIOS DE TRANSMISIÓN
          </div>

          {messages.map((msg) => (
            <div 
              key={msg.id} 
              className={`text-xs flex items-start gap-2.5 group transition-all duration-300 animate-in fade-in-40 slide-in-from-bottom-1 ${
                msg.type === 'system' ? 'opacity-85' : ''
              }`}
            >
              {/* Avatar circular symbol */}
              <div className={`w-6 h-6 rounded-full flex-shrink-0 flex items-center justify-center text-[10px] font-bold text-white shadow-md ${msg.avatarColor}`}>
                {msg.username.substring(0, 2).toUpperCase()}
              </div>

              {/* Message Details */}
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <span className="font-bold text-slate-300 hover:text-white transition cursor-pointer text-[11px]">
                    @{msg.username}
                  </span>
                  
                  {msg.badge && (
                    <span className="text-[8px] px-1 bg-blue-600/20 text-blue-400 rounded font-extrabold uppercase tracking-wider scale-95">
                      {msg.badge}
                    </span>
                  )}
                  
                  <span className="text-[8px] font-mono text-slate-600">
                    {msg.timestamp}
                  </span>
                </div>

                {msg.type === 'comment' ? (
                  <div className="mt-1 flex items-start justify-between gap-2">
                    <p className="text-slate-100 font-medium text-xs leading-relaxed break-words">
                      "{msg.text}"
                    </p>

                    {/* Action buttons inside chat feed (click to reply / click to copy) */}
                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-slate-800 rounded p-0.5 ml-2">
                      <button
                        onClick={() => onSelectComment(msg.text)}
                        className="p-1 hover:bg-blue-600 hover:text-white rounded text-blue-400 cursor-pointer flex items-center gap-1 text-[9px] font-extrabold uppercase"
                        title="Responder este comentario"
                      >
                        <span>Responder</span>
                        <ArrowRight className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <p className={`mt-0.5 italic text-[11px] font-semibold ${
                    msg.systemType === 'like' ? 'text-rose-400/90' :
                    msg.systemType === 'share' ? 'text-emerald-400/90' :
                    'text-amber-400'
                  }`}>
                    {msg.text}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Guide message below feed */}
      <div className="border-t border-slate-800/60 pt-2.5 mt-2 flex items-center gap-2 text-[10px] text-slate-400">
        <Sparkles className="w-3.5 h-3.5 text-blue-400 shrink-0" />
        <span>
          <strong>Tip de Prueba:</strong> Haz clic en el botón <strong>[Responder]</strong> que aparece al pasar el cursor sobre un comentario para mandarlo al Copiloto de forma instantánea.
        </span>
      </div>
    </div>
  );
}
