import React from 'react';
import {
  Sparkles,
  Bot as BotIcon,
  ShieldCheck,
  Cpu,
  FileCode2,
  CheckCircle2,
  AlertTriangle,
  Play,
  Terminal,
  Layers,
  ArrowRight,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import {
  FactoryAgentExecution,
  QASecurityReport,
  AutomationProject,
  BotVersion,
  Bot,
} from '../types';

interface FactoryRunnerProps {
  executions: FactoryAgentExecution[];
  qaReports: QASecurityReport[];
  projects: AutomationProject[];
  botVersions: BotVersion[];
  bots: Bot[];
  isFactoryRunning: boolean;
  onRunFactoryPipeline: (projectId: string) => void;
  selectedOrgId: string;
}

export const FactoryRunner: React.FC<FactoryRunnerProps> = ({
  executions,
  qaReports,
  projects,
  botVersions,
  bots,
  isFactoryRunning,
  onRunFactoryPipeline,
  selectedOrgId,
}) => {
  const orgProjects = projects.filter((p) => p.organizationId === selectedOrgId);
  const activeProject = orgProjects[0];

  const latestExecution = executions.find((e) => e.projectId === activeProject?.id) || executions[0];
  const latestQA = qaReports.find((q) => q.projectId === activeProject?.id) || qaReports[0];
  const latestVersion = botVersions.find((v) => v.id === latestQA?.botVersionId) || botVersions[0];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-purple-950/60 via-slate-900 to-slate-900 p-6 rounded-2xl border border-purple-500/30 backdrop-blur shadow-xl">
        <div>
          <div className="flex items-center space-x-2">
            <Sparkles className="w-6 h-6 text-purple-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Fábrica de Bots — FactoryAgents
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-purple-500/20 text-purple-300 border border-purple-500/30 rounded-full">
              Gemini 3.6 Flash Engine
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Los trabajadores virtuales especializados colaboran automáticamente en la interpretación, diseño híbrido, QA determinista/IA y despliegue del Bot.
          </p>
        </div>

        {activeProject && (
          <button
            onClick={() => onRunFactoryPipeline(activeProject.id)}
            disabled={isFactoryRunning}
            className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-bold text-xs shadow-xl transition-all ${
              isFactoryRunning
                ? 'bg-purple-900/50 text-purple-300 cursor-not-allowed border border-purple-500/30'
                : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-600/20 hover:scale-105'
            }`}
          >
            <Play className="w-4 h-4 text-purple-200 fill-purple-200" />
            <span>
              {isFactoryRunning ? 'Ejecutando FactoryAgents...' : `Ejecutar Fábrica en '${activeProject.name}'`}
            </span>
          </button>
        )}
      </div>

      {/* Agents Roles Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {[
          {
            role: 'Orchestrator',
            title: 'FactoryAgent.Orchestrator',
            desc: 'Coordina y asigna trabajo a los demás agentes.',
            color: 'border-indigo-500/40 text-indigo-400',
          },
          {
            role: 'IngestionAnalyst',
            title: 'FactoryAgent.IngestionAnalyst',
            desc: 'Parsea y limpia fuentes de conocimiento.',
            color: 'border-purple-500/40 text-purple-400',
          },
          {
            role: 'BotArchitect',
            title: 'FactoryAgent.BotArchitect',
            desc: 'Sintetiza prompt & reglas deterministas.',
            color: 'border-emerald-500/40 text-emerald-400',
          },
          {
            role: 'QASecurity',
            title: 'FactoryAgent.QASecurity',
            desc: 'Audit de jailbreak, reachability & lint.',
            color: 'border-red-500/40 text-red-400',
          },
          {
            role: 'DevOpsConfigurator',
            title: 'FactoryAgent.DevOps',
            desc: 'Genera manifiesto de despliegue.',
            color: 'border-amber-500/40 text-amber-400',
          },
        ].map((agent) => (
          <div
            key={agent.role}
            className={`bg-slate-900/60 p-4 rounded-xl border ${agent.color} space-y-1`}
          >
            <span className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-80">
              Virtual Worker
            </span>
            <h4 className="font-bold text-xs text-white">{agent.title}</h4>
            <p className="text-[11px] text-slate-400">{agent.desc}</p>
          </div>
        ))}
      </div>

      {/* Main Execution Log & Artifacts Display */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Terminal Execution Log */}
        <div className="lg:col-span-2 bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl font-mono">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <Terminal className="w-4 h-4 text-purple-400" />
              <span className="text-xs font-bold text-white">Log de Ejecución en Vivo — Factory Pipeline</span>
            </div>
            <span className="text-[10px] bg-purple-500/20 text-purple-300 border border-purple-500/30 px-2 py-0.5 rounded">
              Model: gemini-3.6-flash
            </span>
          </div>

          <div className="bg-slate-900/90 p-4 rounded-xl border border-slate-800 text-xs space-y-2 max-h-[380px] overflow-y-auto">
            {latestExecution?.log.map((line, idx) => (
              <div key={idx} className="flex items-start space-x-2 text-slate-300 leading-relaxed">
                <span className="text-purple-400 font-bold select-none">&gt;</span>
                <span>{line}</span>
              </div>
            ))}
            {isFactoryRunning && (
              <div className="flex items-center space-x-2 text-purple-400 animate-pulse pt-2 font-sans font-semibold">
                <Zap className="w-4 h-4" />
                <span>Generando prompt canónico y ejecutando auditoría de seguridad...</span>
              </div>
            )}
          </div>
        </div>

        {/* QA & Security Audit Card */}
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-white text-sm">QA & Security Audit Report</h3>
          </div>

          {latestQA ? (
            <div className="space-y-4 text-xs">
              {/* Score Badges */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 block uppercase">Resistencia Jailbreak</span>
                  <span className="text-lg font-extrabold text-emerald-400">
                    {latestQA.aiSecurityChecks.jailbreakResistanceScore}/100
                  </span>
                </div>
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-center">
                  <span className="text-[10px] text-slate-400 block uppercase">Calidad Conversacional</span>
                  <span className="text-lg font-extrabold text-indigo-400">
                    {latestQA.aiSecurityChecks.responseQualityScore}/100
                  </span>
                </div>
              </div>

              {/* Deterministic checks */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 space-y-2">
                <span className="font-bold text-slate-300 block mb-1">QA Determinístico:</span>
                <div className="flex justify-between">
                  <span className="text-slate-400">Linting & Types</span>
                  <span className="text-emerald-400 font-bold">PASSED</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Loop Detection</span>
                  <span className="text-emerald-400 font-bold">NO LOOPS</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Cobertura Flujo</span>
                  <span className="text-slate-200 font-bold">{latestQA.deterministicChecks.coveragePercent}%</span>
                </div>
              </div>

              {/* Recommendations */}
              <div>
                <span className="font-bold text-slate-300 block mb-1">Recomendaciones:</span>
                <ul className="list-disc list-inside text-slate-400 space-y-1">
                  {latestQA.recommendations.map((rec, i) => (
                    <li key={i}>{rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="text-xs text-slate-500 text-center py-8">
              Ejecuta la fábrica para generar el informe de QA y seguridad.
            </div>
          )}
        </div>
      </div>

      {/* Generated Bot Version Preview */}
      {latestVersion && (
        <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center space-x-2">
              <FileCode2 className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-white text-sm">
                Artefacto Canónico Generado — BotVersion v{latestVersion.versionNumber}
              </h3>
            </div>
            <span className="text-xs font-mono text-slate-400">ID: {latestVersion.id}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
            <div>
              <span className="font-bold text-slate-300 block mb-2 font-sans">System Prompt Canónico:</span>
              <pre className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-slate-300 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed text-[11px]">
                {latestVersion.systemPrompt}
              </pre>
            </div>

            <div>
              <span className="font-bold text-slate-300 block mb-2 font-sans">Reglas Deterministas Sintetizadas:</span>
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-2 max-h-48 overflow-y-auto">
                {latestVersion.deterministicRules?.length === 0 ? (
                  <span className="text-slate-500">Sin reglas deterministas específicas.</span>
                ) : (
                  latestVersion.deterministicRules?.map((rule, idx) => (
                    <div key={idx} className="p-2 bg-slate-900 rounded border border-slate-800">
                      <span className="text-indigo-400 font-bold block">Pattern: /{rule.triggerPattern}/</span>
                      <span className="text-slate-300 block mt-0.5">{rule.exactResponse}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
