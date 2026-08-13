import React from 'react';
import { Lock, ShieldCheck, FileCheck, Key, UserCheck, AlertTriangle } from 'lucide-react';
import { AuditLog, Organization } from '../types';

interface AuditSecurityProps {
  auditLogs: AuditLog[];
  organizations: Organization[];
  selectedOrgId: string;
}

export const AuditSecurity: React.FC<AuditSecurityProps> = ({
  auditLogs,
  organizations,
  selectedOrgId,
}) => {
  const filteredLogs = auditLogs.filter(
    (l) => l.organizationId === 'global' || l.organizationId === selectedOrgId
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Lock className="w-6 h-6 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Gobernanza, Seguridad & Auditoría
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Ninguna decisión de gobernanza ni despliegue en producción se delega definitivamente a un agente de IA. La autoridad permanece en el Administrador.
          </p>
        </div>
      </div>

      {/* Governance Principles */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
          <ShieldCheck className="w-6 h-6 text-emerald-400" />
          <h3 className="font-bold text-white text-sm">Gobernanza Humana Estricta</h3>
          <p className="text-xs text-slate-400">
            Los FactoryAgents ejecutan la construcción y el QA; el Administrador y el Cliente autorizan las puestas en marcha.
          </p>
        </div>

        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
          <Key className="w-6 h-6 text-purple-400" />
          <h3 className="font-bold text-white text-sm">Aislamiento de Credenciales</h3>
          <p className="text-xs text-slate-400">
            Los secretos (API keys, Meta Tokens) se gestionan mediante referencias seguras (credentials_ref) sin exponerse a clientes o browser.
          </p>
        </div>

        <div className="bg-slate-900/60 p-5 rounded-2xl border border-slate-800 space-y-2">
          <FileCheck className="w-6 h-6 text-indigo-400" />
          <h3 className="font-bold text-white text-sm">Trazabilidad Total</h3>
          <p className="text-xs text-slate-400">
            Cada conversación responde inequívocamente a qué BotVersion y qué prompt o regla determinista la atendió.
          </p>
        </div>
      </div>

      {/* Audit Log Table */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
        <h3 className="font-bold text-white text-sm pb-2 border-b border-slate-800">
          Registro Inmutable de Auditoría
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] tracking-wider">
                <th className="py-2.5 px-3">Fecha / Hora</th>
                <th className="py-2.5 px-3">Usuario / Actor</th>
                <th className="py-2.5 px-3">Acción Registrada</th>
                <th className="py-2.5 px-3">Recurso Objetivo</th>
                <th className="py-2.5 px-3">Tenant</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-slate-300 font-mono">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-950/40 transition">
                  <td className="py-3 px-3 text-slate-400 whitespace-nowrap">
                    {new Date(log.timestamp).toLocaleString()}
                  </td>
                  <td className="py-3 px-3 font-sans font-medium text-slate-200">
                    {log.actorEmail}
                  </td>
                  <td className="py-3 px-3">
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-md">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-slate-300">{log.target}</td>
                  <td className="py-3 px-3 text-slate-500">{log.organizationId}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
