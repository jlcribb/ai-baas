import React from 'react';
import {
  ShieldCheck,
  Building2,
  Cpu,
  Bot,
  Activity,
  Layers,
  Sparkles,
  BarChart3,
  Lock,
  BookOpen,
} from 'lucide-react';
import { Organization, User } from '../types';

interface HeaderProps {
  currentUser: User;
  onUserChange: (user: User) => void;
  organizations: Organization[];
  selectedOrgId: string;
  onSelectOrg: (id: string) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenVision: () => void;
  onOpenBranding: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentUser,
  onUserChange,
  organizations,
  selectedOrgId,
  onSelectOrg,
  activeTab,
  setActiveTab,
  onOpenVision,
  onOpenBranding,
}) => {
  const isPlatformAdmin = currentUser.role === 'platform_admin';
  const activeOrg = organizations.find((o) => o.id === selectedOrgId);

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-slate-100 sticky top-0 z-40 shadow-xl">
      {/* Top Banner */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
        {/* Logo & Title */}
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-purple-600 to-emerald-500 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Cpu className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg tracking-tight text-white">
                AI-BaaS
              </span>
              <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider font-bold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
                Platform PaaS
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Producción, Entrega y Operación de Bots Conversacionales
            </p>
          </div>
        </div>

        {/* Global Controls & Mode Switcher */}
        <div className="flex flex-wrap items-center gap-3 text-xs">
          {/* Vision Button */}
          <button
            onClick={onOpenVision}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition"
          >
            <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
            <span>Visión Fundacional</span>
          </button>

          {/* Branding & Logos Button */}
          <button
            onClick={onOpenBranding}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-indigo-600/20 hover:bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 transition font-medium"
            title="Gestionar Identidad Visual Jerárquica y Logos"
          >
            <Sparkles className="w-3.5 h-3.5 text-indigo-400" />
            <span>Identidad & Logos</span>
          </button>

          {/* Role Switcher */}
          <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800">
            <button
              onClick={() => {
                onUserChange({
                  id: 'user_admin',
                  email: 'admin@ai-baas.io',
                  name: 'Carlos Mendoza (Gobernanza)',
                  role: 'platform_admin',
                });
              }}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg transition font-medium ${
                isPlatformAdmin
                  ? 'bg-indigo-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Administrador Global</span>
            </button>

            <button
              onClick={() => {
                const firstOrg = organizations[0];
                onUserChange({
                  id: 'user_org_client',
                  email: firstOrg?.contactEmail || 'cliente@tenant.com',
                  name: `Cliente Tenant (${firstOrg?.name || 'Cliente'})`,
                  role: 'org_admin',
                  organizationId: firstOrg?.id,
                });
                if (firstOrg) onSelectOrg(firstOrg.id);
              }}
              className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-lg transition font-medium ${
                !isPlatformAdmin
                  ? 'bg-purple-600 text-white shadow'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Vista Cliente / Tenant</span>
            </button>
          </div>

          {/* Tenant Selector */}
          <div className="flex items-center space-x-2 bg-slate-800/80 px-2.5 py-1 rounded-lg border border-slate-700">
            <Building2 className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={selectedOrgId}
              onChange={(e) => onSelectOrg(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer font-medium"
            >
              {organizations.map((org) => (
                <option key={org.id} value={org.id} className="bg-slate-900 text-white">
                  {org.name} ({org.plan.toUpperCase()})
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="border-t border-slate-800/80 bg-slate-950/60 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center space-x-1 overflow-x-auto py-1">
          <button
            onClick={() => setActiveTab('tenants')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'tenants'
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>01. Tenants & Orgs</span>
          </button>

          <button
            onClick={() => setActiveTab('projects')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'projects'
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>02. Proyectos & Conocimiento</span>
          </button>

          <button
            onClick={() => setActiveTab('context')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'context'
                ? 'bg-sky-600/20 text-sky-300 border border-sky-500/30 font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Layers className="w-4 h-4 text-sky-400" />
            <span>03. Contexto & Objetivos</span>
          </button>

          <button
            onClick={() => setActiveTab('drafts')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'drafts'
                ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/30 font-bold'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>04. Borradores (BotDrafts)</span>
          </button>

          <button
            onClick={() => setActiveTab('factory')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'factory'
                ? 'bg-purple-600/20 text-purple-300 border border-purple-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Sparkles className="w-4 h-4 text-purple-400" />
            <span>03. Fábrica (FactoryAgents)</span>
          </button>

          <button
            onClick={() => setActiveTab('bots')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'bots'
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>04. Productos (Bots)</span>
          </button>

          <button
            onClick={() => setActiveTab('simulator')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'simulator'
                ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Activity className="w-4 h-4 text-emerald-400" />
            <span>05. Simulator Runtime</span>
          </button>

          <button
            onClick={() => setActiveTab('analytics')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'analytics'
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            <span>06. Eventos & Analytics</span>
          </button>

          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center space-x-2 px-3 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition ${
              activeTab === 'audit'
                ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>07. Auditoría & Gobernanza</span>
          </button>
        </div>
      </div>
    </header>
  );
};
