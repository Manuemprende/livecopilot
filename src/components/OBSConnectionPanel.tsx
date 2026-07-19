import React, { useState } from 'react';
import { 
  Laptop, Video, Radio, Settings, AlertCircle, Check, 
  Copy, Smartphone, Volume2, ShieldCheck, Play, HelpCircle
} from 'lucide-react';

export default function OBSConnectionPanel() {
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [streamKey] = useState(() => "live_copilot_" + Math.random().toString(36).substring(2, 10));
  const [streamUrl] = useState("rtmp://live-copilot.net/stream");

  const handleCopyKey = () => {
    navigator.clipboard.writeText(streamKey);
    setCopiedKey(true);
    setTimeout(() => setCopiedKey(false), 2000);
  };

  const handleCopyUrl = () => {
    navigator.clipboard.writeText(streamUrl);
    setCopiedUrl(true);
    setTimeout(() => setCopiedUrl(false), 2000);
  };

  return (
    <div id="obs-connection-panel" className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full justify-between">
      <div>
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800/60 pb-2 mb-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <Radio className="w-4 h-4 text-blue-400 animate-pulse" />
            Integración OBS / TikTok Studio
          </h2>
          <span className="text-[9px] bg-blue-600/10 text-blue-400 border border-blue-500/20 px-2 py-0.5 rounded font-extrabold uppercase">
            CONFIGURACIÓN REAL
          </span>
        </div>

        {/* Dynamic Concept Explanation */}
        <p className="text-xs text-slate-400 leading-relaxed mb-4">
          Para utilizar esta herramienta en tus transmisiones reales sin tener que tocar la computadora mientras vendes, utiliza la configuración de <strong>Cabina Manos Libres</strong>:
        </p>

        {/* Setup Workflow */}
        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
              1
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Pantalla de Referencia</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Abre este copiloto de IA en una <strong>computadora secundaria</strong>, <strong>Tablet</strong> o <strong>celular de repuesto</strong>. Colócalo a un costado, cerca del foco de tu cámara para mirar los textos de reojo mientras hablas.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
              2
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Auricular Susurrador (Recomendado 🎧)</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                Ponte un **auricular inalámbrico (in-ear)** conectado a este dispositivo. Activa la casilla **Auto-leer** en la configuración de voz. El copiloto te **susurrará las respuestas al oído** en cuanto el chat pregunte algo, permitiéndote moverte libremente frente a la cámara sin mirar la pantalla.
              </p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-6 h-6 rounded-full bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
              3
            </div>
            <div>
              <h4 className="text-xs font-bold text-white uppercase tracking-wider mb-0.5">Anclaje Automático de Red (API)</h4>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                En un entorno productivo, usamos el protocolo RTMP y un conector WebSocket de TikTok Live / Instagram Graph API para sincronizar el chat sin que pegues nada manual.
              </p>
            </div>
          </div>
        </div>

        {/* Integration Credentials Sandbox */}
        <div className="mt-4 bg-slate-950/80 rounded-xl p-3 border border-slate-850">
          <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2 flex items-center gap-1">
            <Settings className="w-3.5 h-3.5 text-blue-400" />
            Credenciales de Servidor del Live (Simulado)
          </h4>
          
          <div className="space-y-2">
            <div>
              <label className="block text-[9px] text-slate-500 uppercase font-bold mb-0.5">URL de Transmisión (RTMP)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  readOnly
                  value={streamUrl}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-400 font-mono focus:outline-none"
                />
                <button
                  onClick={handleCopyUrl}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-xs font-bold text-slate-300 transition"
                >
                  {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-[9px] text-slate-500 uppercase font-bold mb-0.5">Clave de Retransmisión (Stream Key)</label>
              <div className="flex gap-2">
                <input
                  type="password"
                  readOnly
                  value={streamKey}
                  className="flex-1 bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-400 font-mono focus:outline-none"
                />
                <button
                  onClick={handleCopyKey}
                  className="px-2.5 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded text-xs font-bold text-slate-300 transition"
                >
                  {copiedKey ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Safety Notice */}
      <div className="mt-3 text-[9px] text-slate-600 bg-blue-950/10 rounded border border-blue-900/15 p-2 font-mono leading-relaxed">
        [CONECTIVIDAD] Este sistema está listo para integrarse mediante webhooks a OBS Studio (como Browser Source) para mostrar subtítulos dinámicos de ofertas en vivo a tu audiencia de forma automática.
      </div>
    </div>
  );
}
