import React from 'react';
import {
  Bot,
  CheckCircle,
  Clock,
  ShieldCheck,
  Building2,
  Share2,
  Sparkles,
  AlertCircle,
  Play,
  QrCode,
  Globe,
  ThumbsUp,
  XCircle,
  Image as ImageIcon,
} from 'lucide-react';
import {
  Bot as BotType,
  BotVersion,
  Approval,
  BotDeployment,
  User,
  Organization,
  AutomationProject,
  MediaAsset,
} from '../types';
import { resolveBotBranding } from '../lib/brandingResolver';
import { BrandingLogoBar } from './BrandingLogoBar';

interface BotsCatalogProps {
  bots: BotType[];
  botVersions: BotVersion[];
  approvals: Approval[];
  deployments: BotDeployment[];
  currentUser: User;
  selectedOrgId: string;
  organizations: Organization[];
  projects: AutomationProject[];
  mediaAssets: MediaAsset[];
  onDecideApproval: (approvalId: string, status: 'approved' | 'rejected', comments: string) => void;
  onOpenSimulatorForBot: (botId: string) => void;
  onOpenBrandingForBot: (botId: string) => void;
}

export const BotsCatalog: React.FC<BotsCatalogProps> = ({
  bots,
  botVersions,
  approvals,
  deployments,
  currentUser,
  selectedOrgId,
  organizations,
  projects,
  mediaAssets,
  onDecideApproval,
  onOpenSimulatorForBot,
  onOpenBrandingForBot,
}) => {
  const isPlatformAdmin = currentUser.role === 'platform_admin';
  const filteredBots = isPlatformAdmin
    ? bots.filter((b) => b.organizationId === selectedOrgId)
    : bots.filter((b) => b.organizationId === currentUser.organizationId);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <span className="px-2.5 py-0.5 text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 rounded-full">ACTIVE / EN OPERACIÓN</span>;
      case 'READY_FOR_REVIEW':
      case 'CLIENT_REVIEW':
        return <span className="px-2.5 py-0.5 text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 rounded-full">PENDIENTE DE REVISIÓN CLIENTE</span>;
      case 'APPROVED':
        return <span className="px-2.5 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">APROBADO POR CLIENTE</span>;
      case 'IN_QA':
        return <span className="px-2.5 py-0.5 text-xs font-bold bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full">EN EVALUACIÓN QA</span>;
      default:
        return <span className="px-2.5 py-0.5 text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700 rounded-full">{status}</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Bot className="w-6 h-6 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Productos Conversacionales (Bots Entregados)
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            El Bot es el producto final construido por la fábrica. Requiere conformidad formal del cliente y aprobación final de gobernanza para entrar en operación activa.
          </p>
        </div>
      </div>

      {/* Bots Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredBots.length === 0 ? (
          <div className="md:col-span-2 p-12 text-center bg-slate-900/40 rounded-2xl border border-slate-800 text-slate-400">
            No hay Bots registrados para esta organización. Ejecuta la fábrica desde la pestaña "Proyectos".
          </div>
        ) : (
          filteredBots.map((bot) => {
            const currentVersion = botVersions.find((v) => v.id === bot.currentVersionId) || botVersions.find((v) => v.botId === bot.id);
            const botApprovals = approvals.filter((a) => a.botId === bot.id);
            const clientApproval = botApprovals.find((a) => a.type === 'CLIENT_CONFORMITY');
            const adminApproval = botApprovals.find((a) => a.type === 'ADMIN_GOVERNANCE');
            const deployment = deployments.find((d) => d.botId === bot.id);

            return (
              <div
                key={bot.id}
                className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-5 shadow-xl flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center space-x-3">
                      <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-indigo-600 to-purple-600 flex items-center justify-center text-white shadow-lg shadow-indigo-600/20">
                        <Bot className="w-6 h-6" />
                      </div>
                      <div>
                        <h3 className="font-bold text-base text-white">{bot.name}</h3>
                        <p className="text-xs text-slate-400 font-mono">ID: {bot.id}</p>
                      </div>
                    </div>

                    <div>{getStatusBadge(bot.status)}</div>
                  </div>

                  <p className="text-xs text-slate-300">{bot.description}</p>

                  {/* Hierarchical Branding Bar */}
                  {(() => {
                    const prj = projects.find((p) => p.id === bot.projectId);
                    const org = organizations.find((o) => o.id === bot.organizationId);
                    const resolvedBranding = resolveBotBranding(bot, prj, org, mediaAssets);

                    return (
                      <div className="mt-4 p-3 bg-slate-950/90 rounded-xl border border-slate-800/80 space-y-2">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                          <span>Identidad Visual (Branding Policy)</span>
                          <button
                            type="button"
                            onClick={() => onOpenBrandingForBot(bot.id)}
                            className="text-indigo-400 hover:text-indigo-300 font-semibold flex items-center gap-1 normal-case text-xs"
                          >
                            <ImageIcon className="w-3 h-3" />
                            Configurar
                          </button>
                        </div>
                        <BrandingLogoBar resolved={resolvedBranding} size="sm" />
                      </div>
                    );
                  })()}

                  {/* Version tag */}
                  {currentVersion && (
                    <div className="mt-3 p-3 bg-slate-950 rounded-xl border border-slate-800 text-xs flex items-center justify-between">
                      <span className="text-slate-400">Versión Activa:</span>
                      <span className="font-bold text-indigo-300 font-mono">
                        BotVersion v{currentVersion.versionNumber} ({currentVersion.deterministicRules?.length || 0} reglas deterministas)
                      </span>
                    </div>
                  )}

                  {/* Governance & Conformity Section */}
                  <div className="mt-4 p-4 bg-slate-950/80 rounded-xl border border-slate-800 space-y-3">
                    <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Proceso de Conformidad & Gobernanza:
                    </h4>

                    {/* Client Approval status */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">1. Conformidad del Cliente:</span>
                      {clientApproval?.status === 'approved' ? (
                        <span className="text-emerald-400 font-bold flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> APROBADO
                        </span>
                      ) : (
                        <span className="text-amber-400 font-bold flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> PENDIENTE
                        </span>
                      )}
                    </div>

                    {/* Client Approval Action Button */}
                    {clientApproval?.status === 'pending' && (
                      <div className="pt-2 border-t border-slate-800/80 flex items-center gap-2">
                        <button
                          onClick={() =>
                            onDecideApproval(
                              clientApproval.id,
                              'approved',
                              'Cliente acepta producto entregado por la fábrica.'
                            )
                          }
                          className="flex-1 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition"
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>Dar Conformidad (Cliente)</span>
                        </button>
                        <button
                          onClick={() =>
                            onDecideApproval(
                              clientApproval.id,
                              'rejected',
                              'Cliente solicita modificaciones al comportamiento.'
                            )
                          }
                          className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-medium"
                        >
                          Rechazar
                        </button>
                      </div>
                    )}

                    {/* Admin Governance Approval status */}
                    <div className="flex items-center justify-between text-xs pt-1">
                      <span className="text-slate-400">2. Gobernanza Administrador:</span>
                      {adminApproval?.status === 'approved' ? (
                        <span className="text-indigo-400 font-bold flex items-center gap-1">
                          <ShieldCheck className="w-3.5 h-3.5" /> AUTORIZADO
                        </span>
                      ) : (
                        <span className="text-slate-500 font-bold">
                          {clientApproval?.status === 'approved' ? 'REVISIÓN PENDIENTE' : 'REQUERE PASO 1'}
                        </span>
                      )}
                    </div>

                    {/* Admin Approval Action Button */}
                    {isPlatformAdmin && adminApproval?.status === 'pending' && clientApproval?.status === 'approved' && (
                      <div className="pt-2 border-t border-slate-800/80">
                        <button
                          onClick={() =>
                            onDecideApproval(
                              adminApproval.id,
                              'approved',
                              'Gobernanza autoriza despliegue en producción.'
                            )
                          }
                          className="w-full py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition shadow"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          <span>Aprobar Despliegue Definitivo (Admin)</span>
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Active Deployment Details */}
                  {deployment && (
                    <div className="mt-3 p-3 bg-emerald-950/30 border border-emerald-500/30 rounded-xl text-xs space-y-1">
                      <div className="flex items-center justify-between text-emerald-300 font-bold">
                        <span className="flex items-center gap-1">
                          <Globe className="w-3.5 h-3.5" /> Canal: {deployment.channel.toUpperCase()}
                        </span>
                        <span>PROD</span>
                      </div>
                      <p className="text-[11px] font-mono text-slate-400 truncate">
                        Webhook: {deployment.webhookUrl}
                      </p>
                    </div>
                  )}
                </div>

                {/* Test in Simulator Button */}
                <div className="pt-4 border-t border-slate-800">
                  <button
                    onClick={() => onOpenSimulatorForBot(bot.id)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-indigo-300 font-bold rounded-xl text-xs flex items-center justify-center gap-2 border border-slate-700 transition"
                  >
                    <Play className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Probar Bot en Runtime Simulator</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
