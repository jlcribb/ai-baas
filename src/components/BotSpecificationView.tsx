import React from 'react';
import { BotSpecification } from '../types';
import { Printer, ShieldCheck, CheckCircle2, FileText, ArrowLeft, Building2, FolderKanban, Bot } from 'lucide-react';

interface BotSpecificationViewProps {
  spec: BotSpecification;
  onBack: () => void;
}

export function BotSpecificationView({ spec, onBack }: BotSpecificationViewProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto p-4 sm:p-6 print:p-0 print:max-w-none">
      
      {/* Action Bar (Hidden on Print) */}
      <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 p-4 rounded-2xl shadow-lg print:hidden">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a Borradores</span>
        </button>

        <div className="flex items-center gap-3">
          <span className="text-xs text-slate-400">Especificación Canónica Imprimible</span>
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-medium shadow-lg shadow-indigo-600/30 transition-all"
          >
            <Printer className="w-4 h-4" />
            <span>Imprimir / Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Paper Document Container */}
      <div className="bg-white text-slate-900 rounded-2xl p-8 sm:p-12 shadow-2xl border border-slate-200 space-y-8 print:shadow-none print:border-none print:p-0 print:rounded-none">
        
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <div className="text-xs font-bold uppercase tracking-widest text-indigo-700">
              AI-BaaS Platform — Ficha Técnica Canónica
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Especificación de Bot Asistente
            </h1>
            <p className="text-xs text-slate-600 mt-1">
              Documento formal de diseño, contexto jerárquico, flujos y gobernanza para aprobación de cliente.
            </p>
          </div>

          <div className="text-right sm:border-l sm:border-slate-300 sm:pl-6 text-xs text-slate-600 space-y-1">
            <div><strong>ID Especificación:</strong> SPEC-{spec.draftOrVersion.id}</div>
            <div><strong>Fecha Generación:</strong> {new Date(spec.draftOrVersion.generationDate).toLocaleDateString()}</div>
            <div><strong>Estado Revisión:</strong> <span className="font-semibold text-emerald-700">{spec.clientReviewStatus}</span></div>
          </div>
        </div>

        {/* Section 1: Contexto Jerárquico de Negocio */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-300 pb-2">
            <Building2 className="w-5 h-5 text-indigo-700" />
            1. Contexto Jerárquico de Negocio (Consolidador)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-indigo-900 uppercase tracking-wide">Nivel 1: Organización</div>
              <div className="font-semibold text-slate-800">{spec.organization.name}</div>
              <div><strong>Actividad:</strong> {spec.organizationContext?.activity}</div>
              <div><strong>Industria:</strong> {spec.organizationContext?.industry}</div>
              <div className="text-amber-800 font-medium mt-1">
                <strong>Restricciones Globales:</strong>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                  {spec.organizationContext?.constraints.map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-sky-900 uppercase tracking-wide">Nivel 2: Proyecto</div>
              <div className="font-semibold text-slate-800">{spec.project.name}</div>
              <div><strong>Objetivo:</strong> {spec.projectObjective?.objective}</div>
              <div className="text-red-800 font-medium mt-1">
                <strong>Out of Scope (Fuera de Alcance):</strong>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                  {spec.projectObjective?.outOfScope.map((o, i) => (
                    <li key={i}>{o}</li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="font-bold text-emerald-900 uppercase tracking-wide">Nivel 3: Bot</div>
              <div className="font-semibold text-slate-800">{spec.bot.name}</div>
              <div><strong>Función:</strong> {spec.botObjective?.purpose}</div>
              <div><strong>Tono:</strong> {spec.botObjective?.tone}</div>
              <div className="text-red-800 font-medium mt-1">
                <strong>Acciones Prohibidas:</strong>
                <ul className="list-disc pl-4 mt-0.5 space-y-0.5">
                  {spec.botObjective?.prohibitedActions.map((pa, i) => (
                    <li key={i}>{pa}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Definición de Prompts y Reglas */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-300 pb-2">
            <FileText className="w-5 h-5 text-indigo-700" />
            2. Definición Canónica de System Prompt
          </h2>

          <div className="p-4 rounded-xl bg-slate-900 text-slate-100 font-mono text-xs leading-relaxed space-y-2">
            <div className="text-indigo-400 font-bold">// System Prompt Configurado</div>
            <p className="whitespace-pre-wrap">{spec.prompts.systemPrompt}</p>
          </div>
        </div>

        {/* Section 3: Flujos de Conversación y Botones */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2 border-b border-slate-300 pb-2">
            <Bot className="w-5 h-5 text-indigo-700" />
            3. Flujos Interactivos y Opciones de Presentación
          </h2>

          <div className="space-y-4 text-xs">
            {spec.flows.map((fl) => (
              <div key={fl.id} className="border border-slate-300 rounded-xl overflow-hidden">
                <div className="bg-slate-100 p-3 font-bold text-slate-800 flex items-center justify-between border-b border-slate-300">
                  <span>Flujo: {fl.name}</span>
                  <span className="font-mono text-slate-500 font-normal">Trigger: {fl.triggerIntent}</span>
                </div>

                <div className="p-4 space-y-3">
                  {fl.items.map((it) => (
                    <div key={it.id} className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                      <div className="flex items-center justify-between text-slate-600 font-mono text-[11px]">
                        <span>Paso #{it.stepNumber}</span>
                        <span>Presentación: {it.presentation.cardType}</span>
                      </div>
                      <p className="font-medium text-slate-900 text-sm">{it.message}</p>

                      {it.inputInstruction && (
                        <div className="p-2.5 bg-emerald-50 border border-emerald-300 rounded-lg text-xs space-y-1 font-mono">
                          <div className="font-bold text-emerald-900 flex items-center justify-between">
                            <span>Contract: InputInstruction ({it.inputInstruction.inputType})</span>
                            <span className="text-[10px] text-emerald-700">Required: {it.inputInstruction.required ? 'YES' : 'NO'} | Mode: {it.inputInstruction.parsingMode}</span>
                          </div>
                          {it.inputInstruction.mask && <div>Mask/Format: {it.inputInstruction.mask}</div>}
                          {it.inputInstruction.validation?.pattern && <div>Regex Pattern: {it.inputInstruction.validation.pattern}</div>}
                          {it.inputInstruction.validation?.allowedValues && (
                            <div>Allowed Values: {it.inputInstruction.validation.allowedValues.map((v) => (typeof v === 'string' ? v : v.canonicalValue)).join(', ')}</div>
                          )}
                          <div>Retry Policy: Max {it.inputInstruction.retryPolicy?.maxAttempts || 3} attempts → On Exhausted: {it.inputInstruction.retryPolicy?.onExhausted || 'HUMAN_HANDOFF'}</div>
                        </div>
                      )}

                      {it.actions && it.actions.length > 0 && (
                        <div className="pt-2 border-t border-slate-200 flex flex-wrap gap-2">
                          {it.actions.map((act) => (
                            <span key={act.id} className="px-3 py-1 bg-indigo-100 text-indigo-800 rounded-md font-semibold text-xs border border-indigo-200">
                              {act.label} ({act.actionType})
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Section 4: Matriz de Firmas y Conformidad del Cliente */}
        <div className="pt-8 border-t-2 border-slate-900 space-y-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-700" />
            4. Conformidad del Cliente y Gobernanza
          </h2>

          <p className="text-xs text-slate-600">
            Al firmar este documento, el Administrador y el Cliente confirman la revisión del alcance, restricciones de seguridad y comportamiento simulado del Asistente Virtual.
          </p>

          <div className="grid grid-cols-2 gap-12 pt-8 text-xs">
            <div className="border-t border-slate-400 pt-3 text-center space-y-1">
              <div className="font-bold text-slate-900">Firma Responsable del Cliente</div>
              <div className="text-slate-500">{spec.organization.name}</div>
            </div>

            <div className="border-t border-slate-400 pt-3 text-center space-y-1">
              <div className="font-bold text-slate-900">Aprobación Gobernanza AI-BaaS</div>
              <div className="text-slate-500">Plataforma FactoryAgent.BotArchitect</div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
