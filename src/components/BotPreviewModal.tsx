import React from 'react';
import { BotDraft, ResolvedBotBranding } from '../types';
import { Eye, X, Send, Bot as BotIcon, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';

interface BotPreviewModalProps {
  draft: BotDraft;
  branding?: ResolvedBotBranding;
  onClose: () => void;
}

export function BotPreviewModal({ draft, branding, onClose }: BotPreviewModalProps) {
  const firstFlow = draft.flows[0];
  const firstItem = firstFlow?.items[0];

  const firstLogo = branding?.logos?.[0];
  const primaryColor = '#0284c7';
  const logoUrl = firstLogo?.url || '';

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-sky-950/80 border border-sky-500/30 text-sky-400">
              <Eye className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                Previsualización Canal WhatsApp / WebWidget
              </h2>
              <p className="text-xs text-slate-400">
                Previsualización rápida de presentación inicial y botones ("¿Cómo se ve?")
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Branding Meta info */}
        <div className="px-4 py-2 bg-slate-950/60 border-b border-slate-800 text-xs text-slate-400 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-slate-500">Origen Logo:</span>
            <span className="text-sky-300 font-mono">{firstLogo?.source || 'ORGANIZATION'}</span>
          </div>
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Canonical Draft ID: {draft.id}</span>
          </div>
        </div>

        {/* Phone Chat Wrapper Container */}
        <div className="p-6 overflow-y-auto bg-slate-950/90 flex-1 flex flex-col justify-center items-center">
          <div className="w-full max-w-sm rounded-3xl border-4 border-slate-800 bg-slate-900 overflow-hidden shadow-2xl flex flex-col h-[520px]">
            
            {/* Phone Header */}
            <div
              className="p-3 text-white flex items-center gap-3 border-b border-slate-800"
              style={{ backgroundColor: primaryColor }}
            >
              {logoUrl ? (
                <img src={logoUrl} alt="Logo" className="w-8 h-8 rounded-full object-cover bg-white/10 p-0.5 border border-white/20" />
              ) : (
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center font-bold text-xs text-white">
                  BOT
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm truncate">Asistente Virtual</div>
                <div className="text-[10px] text-white/80 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> En línea
                </div>
              </div>
            </div>

            {/* Chat Body */}
            <div className="flex-1 p-3 space-y-3 overflow-y-auto bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]">
              
              {/* Bot Welcome Message */}
              <div className="flex gap-2 items-start max-w-[88%]">
                <div className="w-6 h-6 rounded-full bg-sky-900/60 text-sky-400 flex items-center justify-center flex-shrink-0 text-xs border border-sky-500/30">
                  <BotIcon className="w-3.5 h-3.5" />
                </div>
                <div className="space-y-2">
                  <div className="p-3 rounded-2xl rounded-tl-xs bg-slate-800 border border-slate-700/80 text-xs text-slate-100 shadow-sm leading-relaxed">
                    {firstItem?.message || "¡Hola! Bienvenido al asistente."}
                  </div>

                  {/* Rich Content Card */}
                  {firstItem?.content && firstItem.content.length > 0 && (
                    <div className="p-3 rounded-xl bg-slate-850 border border-slate-700/60 text-xs text-slate-300 space-y-1">
                      {firstItem.content.map((cnt) => (
                        <div key={cnt.id} className="text-[11px] text-slate-300">
                          {cnt.value}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Dynamic Action Buttons Grid */}
                  {firstItem?.actions && firstItem.actions.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {firstItem.actions.map((act) => (
                        <button
                          key={act.id}
                          className="w-full text-left p-2.5 rounded-xl border border-sky-500/40 bg-sky-950/40 hover:bg-sky-900/60 text-sky-200 text-xs font-medium flex items-center justify-between transition-all group"
                        >
                          <span>{act.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-sky-400 group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Phone Input Box Mock */}
            <div className="p-2.5 bg-slate-950 border-t border-slate-800 flex items-center gap-2">
              <input
                type="text"
                disabled
                placeholder="Escribe tu mensaje..."
                className="flex-1 bg-slate-900 border border-slate-800 rounded-full px-3 py-1.5 text-xs text-slate-400 cursor-not-allowed"
              />
              <button
                disabled
                className="p-1.5 rounded-full text-white/50 cursor-not-allowed"
                style={{ backgroundColor: primaryColor }}
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
          >
            Cerrar Previsualización
          </button>
        </div>

      </div>
    </div>
  );
}
