import React, { useState } from 'react';
import {
  BotDraft,
  Bot,
  BotDraftStatus,
  Flow,
  FlowItem,
  ResolvedBotBranding,
  SimulationRun,
  SimulationReport,
  BotSpecification,
} from '../types';
import {
  FileCode,
  Sparkles,
  Eye,
  Play,
  FileText,
  CheckCircle2,
  Plus,
  Trash2,
  Save,
  Send,
  Layers,
  Bot as BotIcon,
  HelpCircle,
  Clock,
  ArrowRight,
  ChevronRight,
  ShieldCheck,
  Edit3,
} from 'lucide-react';
import { BotPreviewModal } from './BotPreviewModal';
import { BotSimulationModal } from './BotSimulationModal';
import { BotSpecificationView } from './BotSpecificationView';

interface BotDraftEditorProps {
  bots: Bot[];
  selectedBotId: string;
  drafts: BotDraft[];
  onGenerateDraft: (botId: string) => Promise<void>;
  onUpdateDraft: (draftId: string, data: Partial<BotDraft>) => Promise<void>;
  onRunSimulationStep: (
    draftId: string,
    userInput: string,
    stepNumber: number
  ) => Promise<{ simulationRun: SimulationRun; report: SimulationReport }>;
  onGetSpecification: (draftId: string) => Promise<BotSpecification>;
  onApproveToVersion: (draftId: string) => Promise<void>;
}

export function BotDraftEditor({
  bots,
  selectedBotId,
  drafts,
  onGenerateDraft,
  onUpdateDraft,
  onRunSimulationStep,
  onGetSpecification,
  onApproveToVersion,
}: BotDraftEditorProps) {
  const currentBot = bots.find((b) => b.id === selectedBotId) || bots[0];
  const botDrafts = drafts.filter((d) => d.botId === currentBot?.id);
  
  const [selectedDraftId, setSelectedDraftId] = useState<string>(botDrafts[0]?.id || '');
  const activeDraft = botDrafts.find((d) => d.id === selectedDraftId) || botDrafts[0];

  const [showPreview, setShowPreview] = useState(false);
  const [showSimulation, setShowSimulation] = useState(false);
  const [spec, setSpec] = useState<BotSpecification | null>(null);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Editable Draft Flow State
  const [flows, setFlows] = useState<Flow[]>(activeDraft?.flows || []);
  const [systemPrompt, setSystemPrompt] = useState(activeDraft?.prompts.systemPrompt || '');

  // Keep local form in sync when activeDraft changes
  React.useEffect(() => {
    if (activeDraft) {
      setFlows(activeDraft.flows || []);
      setSystemPrompt(activeDraft.prompts?.systemPrompt || '');
    }
  }, [activeDraft?.id]);

  const handleGenerateNew = async () => {
    if (!currentBot) return;
    setIsGenerating(true);
    try {
      await onGenerateDraft(currentBot.id);
      setSuccessMsg('Nuevo BotDraft generado a partir del contexto jerárquico.');
      setTimeout(() => setSuccessMsg(null), 3500);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveDraft = async () => {
    if (!activeDraft) return;
    setIsSaving(true);
    try {
      await onUpdateDraft(activeDraft.id, {
        flows,
        prompts: {
          ...activeDraft.prompts,
          systemPrompt,
        },
        status: activeDraft.status === 'GENERATED' ? 'EDITING' : activeDraft.status,
      });
      setSuccessMsg('BotDraft guardado correctamente.');
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert(err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleStatusChange = async (newStatus: BotDraftStatus) => {
    if (!activeDraft) return;
    try {
      await onUpdateDraft(activeDraft.id, { status: newStatus });
      setSuccessMsg(`Estado actualizado a: ${newStatus}`);
      setTimeout(() => setSuccessMsg(null), 3000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleFetchSpec = async () => {
    if (!activeDraft) return;
    try {
      const result = await onGetSpecification(activeDraft.id);
      setSpec(result);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleApprove = async () => {
    if (!activeDraft) return;
    if (confirm('¿Confirmas aprobar este BotDraft y convertirlo en versión de producción?')) {
      try {
        await onApproveToVersion(activeDraft.id);
        setSuccessMsg('¡BotDraft APROBADO! Se ha publicado como nueva versión activa del Bot.');
        setTimeout(() => setSuccessMsg(null), 4000);
      } catch (err: any) {
        alert(err.message);
      }
    }
  };

  if (spec) {
    return <BotSpecificationView spec={spec} onBack={() => setSpec(null)} />;
  }

  const getStatusBadge = (status?: BotDraftStatus) => {
    switch (status) {
      case 'GENERATED':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-sky-950 text-sky-300 border border-sky-500/40">1. GENERADO</span>;
      case 'EDITING':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-indigo-950 text-indigo-300 border border-indigo-500/40">2. EN EDICIÓN</span>;
      case 'READY_FOR_PREVIEW':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-950 text-purple-300 border border-purple-500/40">3. PREVISUALIZACIÓN</span>;
      case 'READY_FOR_SIMULATION':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-950 text-amber-300 border border-amber-500/40">4. EN SIMULACIÓN</span>;
      case 'READY_FOR_CLIENT_REVIEW':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-teal-950 text-teal-300 border border-teal-500/40">5. REVISIÓN CLIENTE</span>;
      case 'APPROVED':
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-950 text-emerald-300 border border-emerald-500/40">6. APROBADO (GOVERNANCE)</span>;
      default:
        return <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-800 text-slate-300">BORRADOR</span>;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Top Banner */}
      <div className="bg-slate-900/90 border border-slate-800 p-6 rounded-2xl shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-semibold text-xs uppercase tracking-wider">
            <FileCode className="w-4 h-4" />
            Edición & Evaluación de BotDrafts Canónicos
          </div>
          <h1 className="text-2xl font-bold text-white mt-1">
            Estudio de Borradores: {currentBot?.name || 'Bot'}
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Edita los mensajes, botones y prompts del borrador. Valida visualmente ("¿Cómo se ve?") y funcionalmente ("¿Cómo funciona?") antes de entregar al cliente.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleGenerateNew}
            disabled={isGenerating}
            className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium transition-all shadow-lg shadow-indigo-600/30"
          >
            <Sparkles className="w-4 h-4" />
            <span>Regenerar Borrador</span>
          </button>

          {activeDraft && (
            <button
              onClick={handleSaveDraft}
              disabled={isSaving}
              className="flex items-center gap-2 px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-medium border border-slate-700 transition-colors"
            >
              <Save className="w-4 h-4 text-emerald-400" />
              <span>Guardar Cambios</span>
            </button>
          )}
        </div>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/50 text-emerald-200 text-xs font-medium flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Select Draft Selector / Tabs */}
      {botDrafts.length > 0 ? (
        <div className="flex items-center gap-2 overflow-x-auto pb-2 border-b border-slate-800">
          <span className="text-xs text-slate-400 font-semibold mr-2 flex-shrink-0">Borradores Disponibles:</span>
          {botDrafts.map((d) => (
            <button
              key={d.id}
              onClick={() => setSelectedDraftId(d.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium flex items-center gap-2 flex-shrink-0 transition-all border ${
                activeDraft?.id === d.id
                  ? 'bg-indigo-950/80 border-indigo-500 text-indigo-200 shadow-md'
                  : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              <FileCode className="w-3.5 h-3.5" />
              <span>{d.id}</span>
              {getStatusBadge(d.status)}
            </button>
          ))}
        </div>
      ) : (
        <div className="p-8 rounded-2xl bg-slate-900 border border-slate-800 text-center space-y-3">
          <FileCode className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm text-slate-300">No existe ningún BotDraft generado aún para este Bot.</p>
          <button
            onClick={handleGenerateNew}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs rounded-xl font-medium"
          >
            Generar BotDraft Inicial con Gemini
          </button>
        </div>
      )}

      {activeDraft && (
        <div className="space-y-6">
          
          {/* Action Lifecycle Control Bar */}
          <div className="bg-slate-900/80 border border-slate-800 p-4 rounded-2xl flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="text-xs font-bold text-slate-300">Ciclo de Evaluación:</span>
              {getStatusBadge(activeDraft.status)}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={() => setShowPreview(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-sky-950 border border-sky-500/40 hover:bg-sky-900/60 text-sky-200 rounded-xl text-xs font-medium transition-colors"
              >
                <Eye className="w-4 h-4 text-sky-400" />
                <span>¿Cómo se ve? (Preview)</span>
              </button>

              <button
                onClick={() => setShowSimulation(true)}
                className="flex items-center gap-1.5 px-3 py-2 bg-emerald-950 border border-emerald-500/40 hover:bg-emerald-900/60 text-emerald-200 rounded-xl text-xs font-medium transition-colors"
              >
                <Play className="w-4 h-4 text-emerald-400" />
                <span>¿Cómo funciona? (Simulación)</span>
              </button>

              <button
                onClick={handleFetchSpec}
                className="flex items-center gap-1.5 px-3 py-2 bg-purple-950 border border-purple-500/40 hover:bg-purple-900/60 text-purple-200 rounded-xl text-xs font-medium transition-colors"
              >
                <FileText className="w-4 h-4 text-purple-400" />
                <span>Especificación Imprimible</span>
              </button>

              <button
                onClick={() => handleStatusChange('READY_FOR_CLIENT_REVIEW')}
                className="flex items-center gap-1.5 px-3 py-2 bg-amber-950 border border-amber-500/40 hover:bg-amber-900/60 text-amber-200 rounded-xl text-xs font-medium transition-colors"
              >
                <Send className="w-4 h-4 text-amber-400" />
                <span>Conformidad Cliente</span>
              </button>

              <button
                onClick={handleApprove}
                className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-xl text-xs font-medium shadow-md shadow-emerald-600/30 transition-all"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Aprobar a Versión</span>
              </button>
            </div>
          </div>

          {/* Context Snapshot Drawer Summary */}
          <div className="bg-slate-900/60 border border-slate-800 p-4 rounded-xl text-xs space-y-2">
            <div className="flex items-center justify-between text-slate-400 font-semibold">
              <span className="flex items-center gap-1.5 text-indigo-400">
                <Layers className="w-4 h-4" />
                Snapshot de Contexto Utilizado ({activeDraft.generationContextSnapshot?.timestamp ? new Date(activeDraft.generationContextSnapshot.timestamp).toLocaleTimeString() : 'N/A'})
              </span>
              <span className="font-mono text-slate-500">Generado por: {activeDraft.generatedBy}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1 text-slate-300">
              <div className="p-2 rounded bg-slate-950 border border-slate-800">
                <strong className="text-indigo-300 block">Organización:</strong>
                {activeDraft.generationContextSnapshot?.organizationContext.activity}
              </div>

              <div className="p-2 rounded bg-slate-950 border border-slate-800">
                <strong className="text-sky-300 block">Objetivo Proyecto:</strong>
                {activeDraft.generationContextSnapshot?.projectContext.objective}
              </div>

              <div className="p-2 rounded bg-slate-950 border border-slate-800">
                <strong className="text-emerald-300 block">Objetivo Bot:</strong>
                {activeDraft.generationContextSnapshot?.botContext.purpose}
              </div>
            </div>
          </div>

          {/* System Prompt Editor */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3">
            <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-indigo-400" />
              <span>System Prompt Canónico Generado</span>
            </h3>

            <textarea
              rows={4}
              value={systemPrompt}
              onChange={(e) => setSystemPrompt(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-indigo-200 font-mono focus:outline-none focus:border-indigo-500 leading-relaxed"
            />
          </div>

          {/* Flow Items Editor */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                <BotIcon className="w-4 h-4 text-sky-400" />
                <span>Estructura de Flujos y Pasos Interactivos</span>
              </h3>
              <span className="text-xs text-slate-400">{flows.length} Flujos definidos</span>
            </div>

            <div className="space-y-6">
              {flows.map((fl, flIdx) => (
                <div key={fl.id || flIdx} className="border border-slate-800 bg-slate-950/60 rounded-xl p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <input
                      type="text"
                      value={fl.name}
                      onChange={(e) => {
                        const next = [...flows];
                        next[flIdx].name = e.target.value;
                        setFlows(next);
                      }}
                      className="bg-slate-900 border border-slate-800 text-xs font-bold text-sky-300 rounded px-2 py-1 focus:outline-none"
                    />
                    <span className="text-[11px] text-slate-500 font-mono">Intent Trigger: {fl.triggerIntent}</span>
                  </div>

                  {/* Items list */}
                  <div className="space-y-3 pl-2 border-l-2 border-sky-500/30">
                    {fl.items.map((it, itemIdx) => (
                      <div key={it.id || itemIdx} className="bg-slate-900/90 border border-slate-800 rounded-xl p-3 space-y-3">
                        <div className="flex items-center justify-between text-xs text-slate-400 font-mono">
                          <span>Paso #{it.stepNumber}</span>
                          <span className="text-[10px] text-indigo-400">CardType: {it.presentation.cardType}</span>
                        </div>

                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Mensaje del Bot:</label>
                          <textarea
                            rows={2}
                            value={it.message}
                            onChange={(e) => {
                              const next = [...flows];
                              next[flIdx].items[itemIdx].message = e.target.value;
                              setFlows(next);
                            }}
                            className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
                          />
                        </div>

                        {/* Action Buttons Editor */}
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Botones / Opciones Configuradas:</label>
                          <div className="space-y-2">
                            {it.actions.map((act, actIdx) => (
                              <div key={act.id || actIdx} className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={act.label}
                                  onChange={(e) => {
                                    const next = [...flows];
                                    next[flIdx].items[itemIdx].actions[actIdx].label = e.target.value;
                                    setFlows(next);
                                  }}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                                />
                                <select
                                  value={act.actionType}
                                  onChange={(e) => {
                                    const next = [...flows];
                                    next[flIdx].items[itemIdx].actions[actIdx].actionType = e.target.value as any;
                                    setFlows(next);
                                  }}
                                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-sky-400 font-mono"
                                >
                                  <option value="TRIGGER_FLOW">TRIGGER_FLOW</option>
                                  <option value="HANDOFF">HANDOFF</option>
                                  <option value="EXTERNAL_WRITE">EXTERNAL_WRITE</option>
                                  <option value="QUERY_DATA">QUERY_DATA</option>
                                </select>
                                <button
                                  onClick={() => {
                                    const next = [...flows];
                                    next[flIdx].items[itemIdx].actions.splice(actIdx, 1);
                                    setFlows(next);
                                  }}
                                  className="p-1 text-slate-500 hover:text-red-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}

                            <button
                              onClick={() => {
                                const next = [...flows];
                                next[flIdx].items[itemIdx].actions.push({
                                  id: `act_${Date.now()}`,
                                  label: 'Nueva Opción',
                                  actionType: 'TRIGGER_FLOW',
                                  value: 'next_step',
                                });
                                setFlows(next);
                              }}
                              className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 font-medium pt-1"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Agregar Botón / Opciones</span>
                            </button>
                          </div>
                        </div>

                        {/* InputInstruction Editor */}
                        <div className="pt-3 border-t border-slate-800/80 space-y-2">
                          <div className="flex items-center justify-between">
                            <label className="flex items-center gap-2 text-xs font-semibold text-emerald-400 cursor-pointer">
                              <input
                                type="checkbox"
                                checked={!!it.inputInstruction}
                                onChange={(e) => {
                                  const next = [...flows];
                                  if (e.target.checked) {
                                    next[flIdx].items[itemIdx].inputInstruction = {
                                      inputType: 'TEXT',
                                      required: true,
                                      parsingMode: 'NORMALIZE',
                                      retryPolicy: { maxAttempts: 3, onExhausted: 'HUMAN_HANDOFF' },
                                    };
                                  } else {
                                    delete next[flIdx].items[itemIdx].inputInstruction;
                                  }
                                  setFlows(next);
                                }}
                                className="rounded bg-slate-950 border-slate-800 text-emerald-500 focus:ring-0"
                              />
                              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                              <span>Validación Determinística de Entrada (InputInstruction)</span>
                            </label>

                            {it.inputInstruction && (
                              <span className="text-[10px] font-mono text-emerald-300 bg-emerald-950 px-2 py-0.5 rounded border border-emerald-500/30">
                                {it.inputInstruction.inputType}
                              </span>
                            )}
                          </div>

                          {it.inputInstruction && (
                            <div className="p-3 bg-slate-950/80 border border-emerald-500/30 rounded-xl space-y-3 text-xs text-slate-300">
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">Tipo de Entrada:</label>
                                  <select
                                    value={it.inputInstruction.inputType}
                                    onChange={(e) => {
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.inputType = e.target.value as any;
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-emerald-300 font-mono font-bold"
                                  >
                                    <option value="TEXT">TEXT (Texto Libre)</option>
                                    <option value="INTEGER">INTEGER (Entero)</option>
                                    <option value="DECIMAL">DECIMAL (Decimal)</option>
                                    <option value="DATE">DATE (Fecha DD/MM/AAAA)</option>
                                    <option value="DATETIME">DATETIME (Fecha y Hora)</option>
                                    <option value="EMAIL">EMAIL (Correo Electrónico)</option>
                                    <option value="PHONE">PHONE (Teléfono)</option>
                                    <option value="BOOLEAN">BOOLEAN (Sí/No)</option>
                                    <option value="ENUM">ENUM (Opciones Fijas / Alias)</option>
                                    <option value="IDENTIFIER">IDENTIFIER (ID / RUT / DNI)</option>
                                    <option value="CUSTOM_PATTERN">CUSTOM_PATTERN (Regex)</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">Modo de Procesamiento:</label>
                                  <select
                                    value={it.inputInstruction.parsingMode || 'NORMALIZE'}
                                    onChange={(e) => {
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.parsingMode = e.target.value as any;
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-sky-300 font-mono"
                                  >
                                    <option value="NORMALIZE">NORMALIZE (Limpiar y normalizar)</option>
                                    <option value="STRICT">STRICT (Estricto sin alterar)</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">Formato / Máscara:</label>
                                  <input
                                    type="text"
                                    placeholder="ej: DD/MM/YYYY o NN.NNN.NNN"
                                    value={it.inputInstruction.mask || ''}
                                    onChange={(e) => {
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.mask = e.target.value;
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200 font-mono"
                                  />
                                </div>
                              </div>

                              {/* Type-Specific Validation Rules */}
                              {(it.inputInstruction.inputType === 'CUSTOM_PATTERN' || it.inputInstruction.inputType === 'TEXT') && (
                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">Expresión Regular (Pattern):</label>
                                  <input
                                    type="text"
                                    placeholder="ej: ^[0-9]{7,8}$"
                                    value={it.inputInstruction.validation?.pattern || ''}
                                    onChange={(e) => {
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.validation = {
                                          ...next[flIdx].items[itemIdx].inputInstruction!.validation,
                                          pattern: e.target.value,
                                        };
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-emerald-200"
                                  />
                                </div>
                              )}

                              {it.inputInstruction.inputType === 'ENUM' && (
                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">
                                    Valores Permitidos (Valores canónicos separados por coma):
                                  </label>
                                  <input
                                    type="text"
                                    placeholder="ej: INFO, TURNO, SOPORTE"
                                    value={
                                      it.inputInstruction.validation?.allowedValues
                                        ? it.inputInstruction.validation.allowedValues.map((v) => v.canonicalValue).join(', ')
                                        : ''
                                    }
                                    onChange={(e) => {
                                      const vals = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.validation = {
                                          ...next[flIdx].items[itemIdx].inputInstruction!.validation,
                                          allowedValues: vals.map((v) => ({ canonicalValue: v, displayLabel: v })),
                                        };
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-emerald-200"
                                  />
                                </div>
                              )}

                              {/* Retry Policy & Custom Error */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-2 pt-1 border-t border-slate-900">
                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">Máx. Reintentos:</label>
                                  <input
                                    type="number"
                                    min={1}
                                    max={10}
                                    value={it.inputInstruction.retryPolicy?.maxAttempts || 3}
                                    onChange={(e) => {
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.retryPolicy = {
                                          ...next[flIdx].items[itemIdx].inputInstruction!.retryPolicy,
                                          maxAttempts: parseInt(e.target.value) || 3,
                                          onExhausted: next[flIdx].items[itemIdx].inputInstruction!.retryPolicy?.onExhausted || 'HUMAN_HANDOFF',
                                        };
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs font-mono text-slate-200"
                                  />
                                </div>

                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">Acción al Agotar Intentos:</label>
                                  <select
                                    value={it.inputInstruction.retryPolicy?.onExhausted || 'HUMAN_HANDOFF'}
                                    onChange={(e) => {
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.retryPolicy = {
                                          ...next[flIdx].items[itemIdx].inputInstruction!.retryPolicy,
                                          maxAttempts: next[flIdx].items[itemIdx].inputInstruction!.retryPolicy?.maxAttempts || 3,
                                          onExhausted: e.target.value as any,
                                        };
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-amber-400 font-mono"
                                  >
                                    <option value="HUMAN_HANDOFF">HUMAN_HANDOFF (Derivar a Operador)</option>
                                    <option value="STOP">STOP (Detener Conversación)</option>
                                    <option value="NEXT">NEXT (Avanzar de todas formas)</option>
                                    <option value="FALLBACK">FALLBACK (Usar Mensaje Fallback)</option>
                                  </select>
                                </div>

                                <div>
                                  <label className="block text-[10px] text-slate-400 mb-0.5">Mensaje de Error Personalizado:</label>
                                  <input
                                    type="text"
                                    placeholder="Error de validación..."
                                    value={it.inputInstruction.errorMessages?.invalidFormat || it.inputInstruction.errorMessages?.patternMismatch || ''}
                                    onChange={(e) => {
                                      const next = [...flows];
                                      if (next[flIdx].items[itemIdx].inputInstruction) {
                                        next[flIdx].items[itemIdx].inputInstruction!.errorMessages = {
                                          invalidFormat: e.target.value,
                                          patternMismatch: e.target.value,
                                          invalidDate: e.target.value,
                                          valueNotAllowed: e.target.value,
                                        };
                                      }
                                      setFlows(next);
                                    }}
                                    className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                                  />
                                </div>
                              </div>

                            </div>
                          )}
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-400 mb-1">Botones / Opciones Configuradas:</label>
                          <div className="space-y-2">
                            {it.actions.map((act, actIdx) => (
                              <div key={act.id || actIdx} className="flex items-center gap-2">
                                <input
                                  type="text"
                                  value={act.label}
                                  onChange={(e) => {
                                    const next = [...flows];
                                    next[flIdx].items[itemIdx].actions[actIdx].label = e.target.value;
                                    setFlows(next);
                                  }}
                                  className="flex-1 bg-slate-950 border border-slate-800 rounded px-2 py-1 text-xs text-slate-200"
                                />
                                <select
                                  value={act.actionType}
                                  onChange={(e) => {
                                    const next = [...flows];
                                    next[flIdx].items[itemIdx].actions[actIdx].actionType = e.target.value as any;
                                    setFlows(next);
                                  }}
                                  className="bg-slate-950 border border-slate-800 rounded px-2 py-1 text-[11px] text-sky-400 font-mono"
                                >
                                  <option value="TRIGGER_FLOW">TRIGGER_FLOW</option>
                                  <option value="HANDOFF">HANDOFF</option>
                                  <option value="EXTERNAL_WRITE">EXTERNAL_WRITE</option>
                                  <option value="QUERY_DATA">QUERY_DATA</option>
                                </select>
                                <button
                                  onClick={() => {
                                    const next = [...flows];
                                    next[flIdx].items[itemIdx].actions.splice(actIdx, 1);
                                    setFlows(next);
                                  }}
                                  className="p-1 text-slate-500 hover:text-red-400"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            ))}

                            <button
                              onClick={() => {
                                const next = [...flows];
                                next[flIdx].items[itemIdx].actions.push({
                                  id: `act_${Date.now()}`,
                                  label: 'Nueva Opción',
                                  actionType: 'TRIGGER_FLOW',
                                  value: 'next_step',
                                });
                                setFlows(next);
                              }}
                              className="text-[11px] text-sky-400 hover:underline flex items-center gap-1 font-medium pt-1"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Agregar Botón / Opciones</span>
                            </button>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>

                </div>
              ))}
            </div>
          </div>

          {/* Modals */}
          {showPreview && (
            <BotPreviewModal
              draft={activeDraft}
              onClose={() => setShowPreview(false)}
            />
          )}

          {showSimulation && (
            <BotSimulationModal
              draft={activeDraft}
              onRunStep={(userInput, stepNumber) => onRunSimulationStep(activeDraft.id, userInput, stepNumber)}
              onClose={() => setShowSimulation(false)}
            />
          )}

        </div>
      )}

    </div>
  );
}
