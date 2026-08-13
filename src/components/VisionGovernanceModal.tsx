import React from 'react';
import { ShieldCheck, Cpu, Bot, CheckCircle2, FileText, ArrowRight, X } from 'lucide-react';

interface VisionGovernanceModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const VisionGovernanceModal: React.FC<VisionGovernanceModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-4xl w-full p-6 sm:p-8 text-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto">
        <button
          onClick={onClose}
          className="absolute top-6 right-6 p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center space-x-3 mb-6">
          <div className="p-3 bg-indigo-600/20 text-indigo-400 rounded-xl border border-indigo-500/30">
            <Cpu className="w-8 h-8" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              AI-BaaS Platform — Visión Fundacional Consolidada
            </h2>
            <p className="text-sm text-indigo-300 font-medium">
              Plataforma PaaS Multi-Tenant para la Producción, Entrega y Operación de Bots Conversacionales
            </p>
          </div>
        </div>

        {/* Fundamental Principle Badge */}
        <div className="p-4 bg-indigo-950/60 border border-indigo-500/30 rounded-xl mb-6">
          <div className="text-xs font-semibold text-indigo-300 uppercase tracking-wider mb-1">
            Principio Operativo Definitivo (#73)
          </div>
          <p className="text-base font-semibold text-white leading-relaxed">
            "ADMINISTRATOR governs • FACTORY AGENTS work • PROJECT organizes production • BOT is the product • CLIENT requests and accepts • RUNTIME executes • EVENTS observe • PLATFORM controls."
          </p>
        </div>

        <div className="space-y-6 text-sm text-slate-300 leading-relaxed">
          {/* Hierarchy */}
          <div className="bg-slate-950 p-5 rounded-xl border border-slate-800">
            <h3 className="font-bold text-white text-base mb-3 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-400" />
              Jerarquía Fundacional Oficial
            </h3>
            <div className="font-mono text-xs text-indigo-200 bg-slate-900/80 p-4 rounded-lg border border-slate-800 space-y-1">
              <div>PLATFORM</div>
              <div className="pl-4">├── ADMINISTRATOR (Gobernanza Total)</div>
              <div className="pl-4">└── ORGANIZATION / CLIENT (Multi-Tenant Isolation)</div>
              <div className="pl-8">├── USERS & MEMBERSHIPS</div>
              <div className="pl-8">└── AUTOMATION PROJECT (1:N)</div>
              <div className="pl-12">├── REQUIREMENTS (Funcionales / Seguridad)</div>
              <div className="pl-12">├── KNOWLEDGE SOURCES (Documentos, URLs, FAQs)</div>
              <div className="pl-12">├── FACTORY AGENTS EXECUTION (Orchestrator, Ingestion, Architect, QA, DevOps)</div>
              <div className="pl-12">└── BOTS (1:N Producto)</div>
              <div className="pl-16">├── BOT VERSION (1:N Determinista + Generativo)</div>
              <div className="pl-16">└── BOT DEPLOYMENT (Canal WhatsApp / Web)</div>
            </div>
          </div>

          {/* Core Roles of Factory Agents */}
          <div>
            <h3 className="font-bold text-white text-base mb-3 flex items-center gap-2">
              <Bot className="w-5 h-5 text-purple-400" />
              FactoryAgents — Trabajadores Virtuales Especializados
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="font-bold text-indigo-400 block mb-1">FactoryAgent.Orchestrator</span>
                <p className="text-xs text-slate-400">Interpreta requerimientos, asigna tareas a los agentes especializados y consolida entregables.</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="font-bold text-indigo-400 block mb-1">FactoryAgent.IngestionAnalyst</span>
                <p className="text-xs text-slate-400">Normaliza y limpia conocimiento de documentos, tablas, manuales y fuentes autorizadas.</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="font-bold text-indigo-400 block mb-1">FactoryAgent.BotArchitect</span>
                <p className="text-xs text-slate-400">Combina comportamiento estructurado determinista con prompts generativos Gemini.</p>
              </div>
              <div className="p-3 bg-slate-950 rounded-lg border border-slate-800">
                <span className="font-bold text-indigo-400 block mb-1">FactoryAgent.QASecurity</span>
                <p className="text-xs text-slate-400">Ejecuta QA determinístico (loop, lint, reachability) y auditoría semántica anti-jailbreak.</p>
              </div>
            </div>
          </div>

          {/* Hybrid Decision Principle */}
          <div className="bg-slate-950/80 p-4 rounded-xl border border-slate-800">
            <h4 className="font-bold text-emerald-400 mb-1">
              Principio Híbrido: "Deterministic when possible, generative when valuable"
            </h4>
            <p className="text-xs text-slate-400">
              Las operaciones transaccionales, de urgencia médica o cumplimiento regulatorio se ejecutan medante reglas deterministas sin alucinación. El lenguaje natural, la explicación y la empatía se potencian mediante modelos IA Gemini.
            </p>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium rounded-xl text-sm transition shadow-lg shadow-indigo-600/20"
          >
            Entendido, ir a la plataforma
          </button>
        </div>
      </div>
    </div>
  );
};
