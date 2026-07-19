import React, { useState } from 'react';
import { CommentLog } from '../types';
import { 
  History, Trash2, Copy, Play, Check, TrendingUp, HelpCircle, 
  DollarSign, Truck, Archive, ShieldCheck, ShoppingCart, MessageSquare, AlertCircle
} from 'lucide-react';

interface SessionHistoryProps {
  logs: CommentLog[];
  onClearLogs: () => void;
  onDeleteLog: (id: string) => void;
  onSpeak: (text: string) => void;
}

export default function SessionHistory({
  logs,
  onClearLogs,
  onDeleteLog,
  onSpeak
}: SessionHistoryProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const handleCopy = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Calculate quick analytics from comment logs
  const stats = logs.reduce(
    (acc, log) => {
      acc.total += 1;
      acc.intents[log.intent] = (acc.intents[log.intent] || 0) + 1;
      acc.actions[log.action] = (acc.actions[log.action] || 0) + 1;
      return acc;
    },
    { total: 0, intents: {} as Record<string, number>, actions: {} as Record<string, number> }
  );

  // Intent metadata
  const intentLabels: Record<string, { label: string; icon: any; color: string }> = {
    price: { label: 'Precio', icon: DollarSign, color: 'text-emerald-400 bg-emerald-500/10' },
    shipping: { label: 'Envío', icon: Truck, color: 'text-cyan-400 bg-cyan-500/10' },
    stock: { label: 'Unidades', icon: Archive, color: 'text-amber-400 bg-amber-500/10' },
    trust: { label: 'Garantía', icon: ShieldCheck, color: 'text-blue-400 bg-blue-500/10' },
    buy_intent: { label: 'Compra', icon: ShoppingCart, color: 'text-rose-400 bg-rose-500/10' },
    objection: { label: 'Objeción', icon: HelpCircle, color: 'text-orange-400 bg-orange-500/10' },
    smalltalk: { label: 'Chat', icon: MessageSquare, color: 'text-slate-400 bg-slate-500/10' },
    spam: { label: 'Spam', icon: AlertCircle, color: 'text-red-400 bg-red-500/10' }
  };

  const getLabelAndStyle = (intent: string) => {
    return intentLabels[intent] || { label: intent, icon: MessageSquare, color: 'text-slate-400 bg-slate-500/10' };
  };

  return (
    <div id="session-history-panel" className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 shadow-xl flex flex-col h-full justify-between">
      <div>
        <div className="flex items-center justify-between mb-3 border-b border-slate-800/60 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400 flex items-center gap-1.5">
            <History className="w-4 h-4 text-blue-400" />
            Historial de Sesión
          </h2>
          {logs.length > 0 && (
            <button
              onClick={onClearLogs}
              className="text-[10px] uppercase font-bold text-slate-400 hover:text-rose-400 border border-slate-800 rounded px-2.5 py-0.5 bg-slate-950 transition flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Limpiar
            </button>
          )}
        </div>

        {/* Analytics widget */}
        <div className="bg-slate-950/80 rounded-lg p-3 border border-slate-850 mb-4">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2.5">
            <TrendingUp className="w-3.5 h-3.5 text-blue-400 animate-pulse" />
            Métricas del Live en Vivo
          </div>
          
          <div className="grid grid-cols-3 gap-2 text-center mb-1">
            <div className="bg-slate-900/50 p-2 rounded border border-slate-850">
              <div className="text-base font-extrabold text-slate-100 font-mono">{stats.total}</div>
              <div className="text-[9px] text-slate-500 font-bold uppercase">Interacciones</div>
            </div>
            <div className="bg-slate-900/50 p-2 rounded border border-slate-850">
              <div className="text-base font-extrabold text-emerald-400 font-mono">
                {stats.intents['buy_intent'] || 0}
              </div>
              <div className="text-[9px] text-slate-500 font-bold uppercase">Cierres</div>
            </div>
            <div className="bg-slate-900/50 p-2 rounded border border-slate-850">
              <div className="text-base font-extrabold text-amber-400 font-mono">
                {stats.intents['price'] || 0}
              </div>
              <div className="text-[9px] text-slate-500 font-bold uppercase">Preguntas Precio</div>
            </div>
          </div>

          {/* Intent Breakdown horizontal mini-bars */}
          {stats.total > 0 && (
            <div className="mt-3 space-y-1.5 border-t border-slate-900 pt-2.5">
              <div className="text-[9px] font-extrabold text-slate-500 uppercase tracking-widest">Consultas Frecuentes</div>
              {Object.entries(stats.intents).map(([intent, count]) => {
                const meta = getLabelAndStyle(intent);
                const percent = (count / stats.total) * 100;
                return (
                  <div key={intent} className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-400 w-16 truncate capitalize font-semibold">{meta.label}</span>
                    <div className="flex-1 bg-slate-900 rounded-full h-1 overflow-hidden">
                      <div 
                        className="bg-blue-500 h-full rounded-full" 
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono w-4 text-right font-bold">{count}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* History Log Feed */}
        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {logs.length === 0 ? (
            <div className="text-center py-12 text-slate-500 bg-slate-950/40 rounded-lg border border-slate-900/60 p-4">
              <History className="w-8 h-8 mx-auto mb-3 opacity-20 text-blue-400" />
              <p className="text-xs font-bold text-slate-400">No hay historial de interacciones.</p>
              <p className="text-[10px] text-slate-600 mt-1 leading-relaxed">
                Las preguntas de los compradores y respuestas sugerizadas aparecerán aquí en orden secuencial.
              </p>
            </div>
          ) : (
            logs.map((log) => {
              const meta = getLabelAndStyle(log.intent);
              const Icon = meta.icon;
              return (
                <div key={log.id} className="bg-slate-950/60 hover:bg-slate-950 p-3 border border-slate-850 rounded-lg transition relative group">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded flex items-center gap-1 uppercase tracking-wider ${meta.color}`}>
                        <Icon className="w-2.5 h-2.5" />
                        {meta.label}
                      </span>
                      {log.action !== 'answer' && (
                        <span className="text-[9px] bg-slate-800 text-slate-400 px-1.5 py-0.2 rounded font-mono uppercase font-bold">
                          {log.action}
                        </span>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-500 font-mono">
                      {log.timestamp}
                    </span>
                  </div>

                  {/* Comment question */}
                  <div className="mb-2 text-xs border-l-2 border-slate-700 pl-2 text-slate-400 leading-relaxed">
                    <span className="text-[9px] uppercase font-extrabold text-slate-600 block tracking-wider mb-0.5">Espectador:</span>
                    "{log.comment}"
                  </div>

                  {/* Suggested Answer */}
                  <div className="text-xs text-slate-200 font-semibold leading-relaxed">
                    <span className="text-[9px] uppercase font-extrabold text-blue-500 block tracking-wider mb-0.5">Copiloto:</span>
                    "{log.reply}"
                  </div>

                  {/* Quick actions inside history card */}
                  <div className="absolute right-2 top-2 flex items-center gap-1 bg-slate-950/95 rounded border border-slate-800 p-0.5 opacity-90 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onSpeak(log.reply)}
                      className="p-1 hover:bg-slate-850 rounded text-slate-400 hover:text-white cursor-pointer"
                      title="Hablar respuesta"
                    >
                      <Play className="w-3 h-3 text-blue-400" />
                    </button>
                    <button
                      onClick={() => handleCopy(log.id, log.reply)}
                      className="p-1 hover:bg-slate-850 rounded text-slate-400 hover:text-white cursor-pointer"
                      title="Copiar respuesta"
                    >
                      {copiedId === log.id ? (
                        <Check className="w-3 h-3 text-emerald-400" />
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                    <button
                      onClick={() => onDeleteLog(log.id)}
                      className="p-1 hover:bg-slate-850 rounded text-slate-500 hover:text-rose-400 cursor-pointer animate-none"
                      title="Eliminar de historial"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {logs.length > 0 && (
        <div className="text-[9px] text-slate-600 border-t border-slate-850 pt-2.5 text-center font-mono mt-3">
          [DATO] Sesión guardada localmente en tu navegador.
        </div>
      )}
    </div>
  );
}
