import React, { useState } from 'react';
import { Building2, Plus, Shield, CheckCircle, BarChart2, HardDrive, Cpu, Users } from 'lucide-react';
import { Organization, Usage, Quota, User } from '../types';

interface TenantsManagerProps {
  organizations: Organization[];
  usages: Record<string, Usage>;
  quotas: Record<string, Quota>;
  selectedOrgId: string;
  onSelectOrg: (id: string) => void;
  currentUser: User;
  onOpenCreateModal: () => void;
}

export const TenantsManager: React.FC<TenantsManagerProps> = ({
  organizations,
  usages,
  quotas,
  selectedOrgId,
  onSelectOrg,
  currentUser,
  onOpenCreateModal,
}) => {
  const isPlatformAdmin = currentUser.role === 'platform_admin';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur">
        <div>
          <div className="flex items-center space-x-2">
            <Building2 className="w-6 h-6 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Aislamiento Multi-Tenant & Organizaciones
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Cada cliente opera en un espacio lógico aislado con sus propios proyectos, bots, métricas, cuotas y conocimiento.
          </p>
        </div>

        {isPlatformAdmin && (
          <button
            onClick={onOpenCreateModal}
            className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Crear Nuevo Tenant / Cliente</span>
          </button>
        )}
      </div>

      {/* Tenants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {organizations.map((org) => {
          const usage = usages[org.id] || { messagesToday: 0, tokensMonth: 0, conversationsMonth: 0, storageMb: 0 };
          const quota = quotas[org.id] || { maxMessagesPerDay: 1000, maxTokensPerMonth: 5000000, maxConversationsPerMonth: 10000, maxBots: 5 };
          const isSelected = org.id === selectedOrgId;

          const msgPct = Math.min(100, Math.round((usage.messagesToday / (quota.maxMessagesPerDay || 1)) * 100));
          const tokenPct = Math.min(100, Math.round((usage.tokensMonth / (quota.maxTokensPerMonth || 1)) * 100));

          return (
            <div
              key={org.id}
              onClick={() => onSelectOrg(org.id)}
              className={`cursor-pointer rounded-2xl p-6 border transition-all relative overflow-hidden ${
                isSelected
                  ? 'bg-slate-900 border-indigo-500 shadow-xl shadow-indigo-500/10 ring-1 ring-indigo-500/50'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
              }`}
            >
              {isSelected && (
                <div className="absolute top-0 right-0 bg-indigo-600 text-white text-[10px] uppercase tracking-wider font-extrabold px-3 py-1 rounded-bl-xl shadow">
                  Tenant Activo
                </div>
              )}

              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400 font-bold border border-slate-700 overflow-hidden relative">
                    {org.branding?.logoMode === 'CUSTOM' && org.branding.logoAssetRef ? (
                      <img
                        src={org.branding.logoAssetRef}
                        alt={`Logo de ${org.name}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <Building2 className="w-6 h-6" />
                    )}
                  </div>
                  <div>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                        org.branding?.logoMode === 'CUSTOM'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {org.branding?.logoMode === 'CUSTOM' ? 'CUSTOM BRANDING' : 'GENERIC LOGO'}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span
                    className={`inline-block px-2.5 py-0.5 text-[10px] font-bold uppercase rounded-full border ${
                      org.plan === 'enterprise'
                        ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                        : org.plan === 'pro'
                        ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30'
                        : 'bg-slate-800 text-slate-300 border-slate-700'
                    }`}
                  >
                    Plan {org.plan}
                  </span>
                </div>
              </div>

              <h3 className="text-lg font-bold text-white tracking-tight">{org.name}</h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">RUT/TAX: {org.taxId}</p>
              <p className="text-xs text-slate-500 mt-1">Contacto: {org.contactEmail}</p>

              <div className="mt-6 pt-4 border-t border-slate-800/80 space-y-3">
                {/* Messages Quota Meter */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 flex items-center gap-1">
                      <BarChart2 className="w-3.5 h-3.5 text-indigo-400" />
                      Mensajes Hoy
                    </span>
                    <span className="font-medium text-slate-200">
                      {usage.messagesToday.toLocaleString()} / {quota.maxMessagesPerDay.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        msgPct > 80 ? 'bg-amber-500' : 'bg-indigo-500'
                      }`}
                      style={{ width: `${msgPct}%` }}
                    />
                  </div>
                </div>

                {/* Tokens Quota Meter */}
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Cpu className="w-3.5 h-3.5 text-purple-400" />
                      Tokens Mes
                    </span>
                    <span className="font-medium text-slate-200">
                      {(usage.tokensMonth / 1000).toFixed(0)}k / {(quota.maxTokensPerMonth / 1000).toFixed(0)}k
                    </span>
                  </div>
                  <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500 rounded-full transition-all"
                      style={{ width: `${tokenPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                <span>Tenant ID: {org.id}</span>
                <span className="text-emerald-400 flex items-center gap-1 font-sans">
                  <CheckCircle className="w-3 h-3" /> Aislamiento OK
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
