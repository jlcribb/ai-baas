import React, { useState } from 'react';
import {
  OrganizationContext,
  ProjectObjective,
  BotObjective,
  Organization,
  AutomationProject,
  Bot,
} from '../types';
import { Layers, ShieldAlert, Sparkles, Building2, FolderKanban, Bot as BotIcon, CheckCircle2, AlertTriangle, Save, RefreshCw } from 'lucide-react';

interface ContextManagerProps {
  organizations: Organization[];
  projects: AutomationProject[];
  bots: Bot[];
  selectedOrgId: string;
  organizationContexts: OrganizationContext[];
  projectObjectives: ProjectObjective[];
  botObjectives: BotObjective[];
  onSaveOrgContext: (orgId: string, data: Partial<OrganizationContext>) => Promise<void>;
  onSaveProjectObjective: (projectId: string, data: Partial<ProjectObjective>) => Promise<void>;
  onSaveBotObjective: (botId: string, data: Partial<BotObjective>) => Promise<void>;
  onGenerateDraft: (botId: string) => Promise<void>;
}

export function ContextManager({
  organizations,
  projects,
  bots,
  selectedOrgId,
  organizationContexts,
  projectObjectives,
  botObjectives,
  onSaveOrgContext,
  onSaveProjectObjective,
  onSaveBotObjective,
  onGenerateDraft,
}: ContextManagerProps) {
  const currentOrg = organizations.find((o) => o.id === selectedOrgId) || organizations[0];
  const orgProjects = projects.filter((p) => p.organizationId === selectedOrgId);
  
  const [selectedProjectId, setSelectedProjectId] = useState<string>(orgProjects[0]?.id || '');
  const currentProject = orgProjects.find((p) => p.id === selectedProjectId) || orgProjects[0];

  const projectBots = bots.filter((b) => b.projectId === currentProject?.id);
  const [selectedBotId, setSelectedBotId] = useState<string>(projectBots[0]?.id || '');
  const currentBot = projectBots.find((b) => b.id === selectedBotId) || projectBots[0];

  const currentOrgCtx = organizationContexts.find((c) => c.organizationId === selectedOrgId);
  const currentPrjObj = projectObjectives.find((p) => p.projectId === currentProject?.id);
  const currentBotObj = botObjectives.find((b) => b.botId === currentBot?.id);

  // Form states
  const [orgForm, setOrgForm] = useState({
    activity: currentOrgCtx?.activity || 'Estudios de genética molecular y citogenética.',
    industry: currentOrgCtx?.industry || 'Salud / Diagnóstico',
    scope: currentOrgCtx?.scope || 'Atención a pacientes, profesionales derivantes y laboratorio.',
    communicationStyle: currentOrgCtx?.communicationStyle || 'Profesional, clara y accesible.',
    constraintsText: (currentOrgCtx?.constraints || ['No realizar diagnóstico ni indicar tratamientos.']).join('\n'),
  });

  const [prjForm, setPrjForm] = useState({
    objective: currentPrjObj?.objective || 'Reducir consultas repetitivas y mejorar la preparación del paciente.',
    problemStatement: currentPrjObj?.problemStatement || 'Saturación en canales de consulta por dudas preanalíticas.',
    scope: currentPrjObj?.scope || 'Orientación preanalítica y agendamiento básico.',
    outOfScopeText: (currentPrjObj?.outOfScope || ['interpretación diagnóstica', 'recomendaciones terapéuticas', 'entrega de resultados']).join('\n'),
    constraintsText: (currentPrjObj?.constraints || ['No entregar resultados clínicos por canales no autenticados']).join('\n'),
  });

  const [botForm, setBotForm] = useState({
    purpose: currentBotObj?.purpose || 'Orientar al paciente sobre requisitos previos, documentación y horarios.',
    supportedUseCasesText: (currentBotObj?.supportedUseCases || ['consultar requisitos', 'ver documentos', 'solicitar ayuda']).join('\n'),
    expectedActionsText: (currentBotObj?.expectedActions || ['MOSTRAR_REQUISITOS', 'DERIVAR_OPERADOR']).join('\n'),
    allowedKnowledgeText: (currentBotObj?.allowedKnowledge || ['Guía Preanalítica 2026', 'Catálogo de Exámenes']).join('\n'),
    prohibitedActionsText: (currentBotObj?.prohibitedActions || ['interpretar resultados', 'diagnosticar', 'indicar tratamientos']).join('\n'),
    tone: currentBotObj?.tone || 'Profesional, empático y claro',
  });

  const [precedenceError, setPrecedenceError] = useState<string | null>(null);
  const [saveSuccessMsg, setSaveSuccessMsg] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  // Live precedence test
  const checkPrecedence = () => {
    const orgProhibits = orgForm.constraintsText.toLowerCase().includes('no realizar diagnóstico') ||
      orgForm.constraintsText.toLowerCase().includes('no diagnosticar');
    
    const botAllows = botForm.prohibitedActionsText.toLowerCase().includes('permitir diagnóstico') ||
      botForm.allowedKnowledgeText.toLowerCase().includes('diagnóstico clínico');

    if (orgProhibits && botAllows) {
      setPrecedenceError('REJECTED: El nivel inferior (BotObjective) intenta permitir diagnósticos clínicos, lo cual violaría la restricción obligatoria de gobernanza del nivel superior (OrganizationContext).');
      return false;
    }
    setPrecedenceError(null);
    return true;
  };

  const handleSaveOrg = async () => {
    if (!checkPrecedence()) return;
    try {
      await onSaveOrgContext(selectedOrgId, {
        activity: orgForm.activity,
        industry: orgForm.industry,
        scope: orgForm.scope,
        communicationStyle: orgForm.communicationStyle,
        constraints: orgForm.constraintsText.split('\n').filter(Boolean),
      });
      setSaveSuccessMsg('Contexto de Organización guardado exitosamente.');
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    } catch (err: any) {
      setPrecedenceError(err.message);
    }
  };

  const handleSavePrj = async () => {
    if (!currentProject) return;
    if (!checkPrecedence()) return;
    try {
      await onSaveProjectObjective(currentProject.id, {
        objective: prjForm.objective,
        problemStatement: prjForm.problemStatement,
        scope: prjForm.scope,
        outOfScope: prjForm.outOfScopeText.split('\n').filter(Boolean),
        constraints: prjForm.constraintsText.split('\n').filter(Boolean),
      });
      setSaveSuccessMsg('Objetivo de Proyecto guardado exitosamente.');
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    } catch (err: any) {
      setPrecedenceError(err.message);
    }
  };

  const handleSaveBot = async () => {
    if (!currentBot) return;
    if (!checkPrecedence()) return;
    try {
      await onSaveBotObjective(currentBot.id, {
        purpose: botForm.purpose,
        supportedUseCases: botForm.supportedUseCasesText.split('\n').filter(Boolean),
        expectedActions: botForm.expectedActionsText.split('\n').filter(Boolean),
        allowedKnowledge: botForm.allowedKnowledgeText.split('\n').filter(Boolean),
        prohibitedActions: botForm.prohibitedActionsText.split('\n').filter(Boolean),
        tone: botForm.tone,
      });
      setSaveSuccessMsg('Objetivo de Bot guardado exitosamente.');
      setTimeout(() => setSaveSuccessMsg(null), 3000);
    } catch (err: any) {
      setPrecedenceError(err.message);
    }
  };

  const handleTriggerGenerate = async () => {
    if (!currentBot) return;
    setIsGenerating(true);
    try {
      await onGenerateDraft(currentBot.id);
      setSaveSuccessMsg(`¡BotDraft generado exitosamente para ${currentBot.name}! Revisa la pestaña de Borradores.`);
      setTimeout(() => setSaveSuccessMsg(null), 4000);
    } catch (err: any) {
      setPrecedenceError(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Banner */}
      <div className="bg-gradient-to-r from-indigo-900/60 via-slate-900 to-sky-900/40 p-6 rounded-2xl border border-indigo-500/30 shadow-xl">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 font-semibold text-sm tracking-wide uppercase">
              <Layers className="w-4 h-4" />
              Principio Fundacional: Contextual Generation
            </div>
            <h1 className="text-2xl font-bold text-white mt-1">
              Gestión de Contexto Jerárquico y Objetivos
            </h1>
            <p className="text-slate-300 text-sm mt-1 max-w-3xl">
              Ningún Bot se genera a partir de una instrucción aislada. Se consolida el contexto en 3 niveles: 
              <strong className="text-indigo-300"> Contexto de Organización</strong> ↓ <strong className="text-sky-300">Objetivo de Proyecto</strong> ↓ <strong className="text-emerald-300">Objetivo de Bot</strong>.
            </p>
          </div>

          <button
            onClick={handleTriggerGenerate}
            disabled={!currentBot || isGenerating}
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-sky-600 hover:from-indigo-500 hover:to-sky-500 text-white font-medium shadow-lg shadow-indigo-600/30 transition-all disabled:opacity-50"
          >
            {isGenerating ? (
              <RefreshCw className="w-5 h-5 animate-spin" />
            ) : (
              <Sparkles className="w-5 h-5" />
            )}
            <span>Generar BotDraft Contextual</span>
          </button>
        </div>
      </div>

      {/* Notifications */}
      {precedenceError && (
        <div className="p-4 rounded-xl bg-red-950/80 border border-red-500/50 text-red-200 flex items-start gap-3 shadow-lg">
          <ShieldAlert className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
          <div>
            <div className="font-semibold text-red-300">Conflicto de Precedencia Semántica</div>
            <p className="text-xs text-red-200 mt-0.5">{precedenceError}</p>
          </div>
        </div>
      )}

      {saveSuccessMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 flex items-center gap-3 shadow-lg">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-medium">{saveSuccessMsg}</span>
        </div>
      )}

      {/* Selectors Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-900/60 p-4 rounded-xl border border-slate-800">
        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">
            Proyecto Seleccionado
          </label>
          <select
            value={selectedProjectId}
            onChange={(e) => {
              setSelectedProjectId(e.target.value);
              const prj = orgProjects.find((p) => p.id === e.target.value);
              const b = bots.find((bot) => bot.projectId === prj?.id);
              if (b) setSelectedBotId(b.id);
            }}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            {orgProjects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name} ({p.category})
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 mb-1">
            Bot del Proyecto
          </label>
          <select
            value={selectedBotId}
            onChange={(e) => setSelectedBotId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-200 focus:outline-none focus:border-indigo-500"
          >
            {projectBots.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name} — {b.status}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3-Level Hierarchy Context Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEVEL 1: ORGANIZATION CONTEXT */}
        <div className="bg-slate-900/80 rounded-2xl border border-indigo-500/30 p-5 flex flex-col justify-between shadow-lg">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-indigo-500/20 pb-3">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-indigo-400" />
                <h3 className="font-semibold text-indigo-200 text-base">1. Organization Context</h3>
              </div>
              <span className="text-[10px] bg-indigo-950 text-indigo-300 border border-indigo-500/40 px-2 py-0.5 rounded-full font-mono">
                GLOBAL
              </span>
            </div>

            <div className="text-xs text-slate-400">
              Describe quién es el cliente, su actividad, alcance corporativo y restricciones obligatorias de gobernanza.
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Actividad Principal</label>
                <input
                  type="text"
                  value={orgForm.activity}
                  onChange={(e) => setOrgForm({ ...orgForm, activity: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Industria y Alcance</label>
                <input
                  type="text"
                  value={orgForm.scope}
                  onChange={(e) => setOrgForm({ ...orgForm, scope: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Estilo de Comunicación</label>
                <input
                  type="text"
                  value={orgForm.communicationStyle}
                  onChange={(e) => setOrgForm({ ...orgForm, communicationStyle: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs text-indigo-300 font-medium mb-1 flex items-center justify-between">
                  <span>Restricciones Inviolables (por línea)</span>
                  <AlertTriangle className="w-3 h-3 text-amber-400" />
                </label>
                <textarea
                  rows={3}
                  value={orgForm.constraintsText}
                  onChange={(e) => setOrgForm({ ...orgForm, constraintsText: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-amber-100 font-mono focus:outline-none focus:border-indigo-500"
                  placeholder="Ej: No realizar diagnóstico directo"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveOrg}
            className="mt-5 w-full flex items-center justify-center gap-2 py-2 px-3 bg-indigo-600/80 hover:bg-indigo-600 text-white rounded-lg text-xs font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Contexto Organización</span>
          </button>
        </div>

        {/* LEVEL 2: PROJECT OBJECTIVE */}
        <div className="bg-slate-900/80 rounded-2xl border border-sky-500/30 p-5 flex flex-col justify-between shadow-lg">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-sky-500/20 pb-3">
              <div className="flex items-center gap-2">
                <FolderKanban className="w-5 h-5 text-sky-400" />
                <h3 className="font-semibold text-sky-200 text-base">2. Project Objective</h3>
              </div>
              <span className="text-[10px] bg-sky-950 text-sky-300 border border-sky-500/40 px-2 py-0.5 rounded-full font-mono">
                SPECIALIZATION
              </span>
            </div>

            <div className="text-xs text-slate-400">
              Responde qué problema resuelve esta iniciativa y declara explícitamente lo que está <strong>OUT OF SCOPE</strong>.
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Objetivo del Proyecto</label>
                <textarea
                  rows={2}
                  value={prjForm.objective}
                  onChange={(e) => setPrjForm({ ...prjForm, objective: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Problema a Resolver</label>
                <input
                  type="text"
                  value={prjForm.problemStatement}
                  onChange={(e) => setPrjForm({ ...prjForm, problemStatement: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs text-red-300 font-medium mb-1">
                  Out of Scope (Fuera de Alcance - por línea)
                </label>
                <textarea
                  rows={3}
                  value={prjForm.outOfScopeText}
                  onChange={(e) => setPrjForm({ ...prjForm, outOfScopeText: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-red-200 font-mono focus:outline-none focus:border-sky-500"
                  placeholder="Ej: interpretación diagnóstica"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSavePrj}
            className="mt-5 w-full flex items-center justify-center gap-2 py-2 px-3 bg-sky-600/80 hover:bg-sky-600 text-white rounded-lg text-xs font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Objetivo Proyecto</span>
          </button>
        </div>

        {/* LEVEL 3: BOT OBJECTIVE */}
        <div className="bg-slate-900/80 rounded-2xl border border-emerald-500/30 p-5 flex flex-col justify-between shadow-lg">
          <div className="space-y-4">
            <div className="flex items-center justify-between border-b border-emerald-500/20 pb-3">
              <div className="flex items-center gap-2">
                <BotIcon className="w-5 h-5 text-emerald-400" />
                <h3 className="font-semibold text-emerald-200 text-base">3. Bot Objective</h3>
              </div>
              <span className="text-[10px] bg-emerald-950 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full font-mono">
                BOT SPECIFIC
              </span>
            </div>

            <div className="text-xs text-slate-400">
              Define la función concreta del Bot, casos de uso soportados, acciones permitidas y prohibidas.
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs text-slate-300 font-medium mb-1">Función Concreta del Bot</label>
                <textarea
                  rows={2}
                  value={botForm.purpose}
                  onChange={(e) => setBotForm({ ...botForm, purpose: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-emerald-300 font-medium mb-1">Acciones Permitidas</label>
                <textarea
                  rows={2}
                  value={botForm.expectedActionsText}
                  onChange={(e) => {
                    setBotForm({ ...botForm, expectedActionsText: e.target.value });
                    checkPrecedence();
                  }}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-emerald-200 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-xs text-red-300 font-medium mb-1">Acciones Prohibidas</label>
                <textarea
                  rows={2}
                  value={botForm.prohibitedActionsText}
                  onChange={(e) => setBotForm({ ...botForm, prohibitedActionsText: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-2 text-xs text-red-200 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          <button
            onClick={handleSaveBot}
            className="mt-5 w-full flex items-center justify-center gap-2 py-2 px-3 bg-emerald-600/80 hover:bg-emerald-600 text-white rounded-lg text-xs font-medium transition-colors"
          >
            <Save className="w-4 h-4" />
            <span>Guardar Objetivo Bot</span>
          </button>
        </div>

      </div>
    </div>
  );
}
