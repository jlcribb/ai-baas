import React from 'react';
import {
  BarChart3,
  Activity,
  Zap,
  Cpu,
  Clock,
  CheckCircle,
  AlertTriangle,
  Building2,
  TrendingUp,
  MessageSquare,
} from 'lucide-react';
import { PlatformEvent, Usage, Quota, Organization } from '../types';

interface AnalyticsDashboardProps {
  events: PlatformEvent[];
  usages: Record<string, Usage>;
  quotas: Record<string, Quota>;
  organizations: Organization[];
  selectedOrgId: string;
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({
  events,
  usages,
  quotas,
  organizations,
  selectedOrgId,
}) => {
  const currentOrg = organizations.find((o) => o.id === selectedOrgId);
  const usage = usages[selectedOrgId] || { messagesToday: 0, tokensMonth: 0, conversationsMonth: 0, storageMb: 0 };
  const quota = quotas[selectedOrgId] || { maxMessagesPerDay: 1000, maxTokensPerMonth: 5000000, maxConversationsPerMonth: 10000, maxBots: 5 };

  const filteredEvents = events.filter((e) => !e.organizationId || e.organizationId === selectedOrgId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <BarChart3 className="w-6 h-6 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Observabilidad & Analytics Multi-Tenant
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
              {currentOrg?.name || 'Global'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Métricas derivadas de eventos de fábrica y runtime. Drill-down completo desde la plataforma hasta cada versión del Bot.
          </p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Mensajes Atendidos Hoy</span>
            <MessageSquare className="w-4 h-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {usage.messagesToday.toLocaleString()}
          </div>
          <div className="text-[11px] text-slate-500">
            Cuota diaria: {quota.maxMessagesPerDay.toLocaleString()}
          </div>
        </div>

        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Consumo Tokens Mes</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-black text-white">
            {(usage.tokensMonth / 1000).toFixed(1)}k
          </div>
          <div className="text-[11px] text-slate-500">
            Límite mes: {(quota.maxTokensPerMonth / 1000000).toFixed(0)}M tokens
          </div>
        </div>

        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Latencia Promedio</span>
            <Clock className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400">
            180 ms
          </div>
          <div className="text-[11px] text-slate-500">
            Reglas deterministas &lt; 5ms
          </div>
        </div>

        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
          <div className="flex items-center justify-between text-slate-400 text-xs">
            <span>Calidad Conversacional QA</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-white">
            96.8%
          </div>
          <div className="text-[11px] text-emerald-400 font-bold">
            0 alucinaciones reportadas
          </div>
        </div>
      </div>

      {/* Events Log Stream */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-indigo-400" />
            <h3 className="font-bold text-white text-sm">
              Stream de Eventos en Tiempo Real (Platform Events)
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono">
            {filteredEvents.length} eventos registrados
          </span>
        </div>

        <div className="space-y-2 max-h-[400px] overflow-y-auto">
          {filteredEvents.map((evt) => (
            <div
              key={evt.id}
              className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 flex items-start justify-between text-xs"
            >
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <span
                    className={`px-2 py-0.5 text-[9px] font-bold uppercase rounded-full ${
                      evt.category === 'factory'
                        ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                        : evt.category === 'security'
                        ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {evt.category}
                  </span>
                  <span className="font-bold text-slate-200 font-mono">{evt.type}</span>
                </div>
                <p className="text-[11px] text-slate-400 font-mono">
                  {JSON.stringify(evt.details)}
                </p>
              </div>

              <span className="text-[10px] text-slate-500 font-mono whitespace-nowrap">
                {new Date(evt.timestamp).toLocaleTimeString()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
