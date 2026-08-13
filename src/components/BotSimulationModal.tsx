import React, { useState } from 'react';
import { BotDraft, SimulationRun, SimulationReport } from '../types';
import { Play, X, Send, Bot as BotIcon, ShieldAlert, CheckCircle2, AlertTriangle, Cpu, ArrowRight } from 'lucide-react';

interface BotSimulationModalProps {
  draft: BotDraft;
  onRunStep: (userInput: string, stepNumber: number) => Promise<{ simulationRun: SimulationRun; report: SimulationReport }>;
  onClose: () => void;
}

export function BotSimulationModal({ draft, onRunStep, onClose }: BotSimulationModalProps) {
  const [userInput, setUserInput] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [simulation, setSimulation] = useState<SimulationRun | null>(null);
  const [report, setReport] = useState<SimulationReport | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSend = async () => {
    if (!userInput.trim() && currentStep > 1) return;
    setIsLoading(true);
    try {
      const res = await onRunStep(userInput || 'Inicio de simulación', currentStep);
      setSimulation(res.simulationRun);
      setReport(res.report);
      setCurrentStep((prev) => prev + 1);
      setUserInput('');
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-4xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        
        {/* Header */}
        <div className="p-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-950/80 border border-emerald-500/30 text-emerald-400">
              <Play className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white flex items-center gap-2">
                Simulador de Comportamiento Canónico ("¿Cómo funciona?")
              </h2>
              <p className="text-xs text-slate-400">
                Ejecuta la definición canónica del BotDraft paso a paso sin desplegar runtime.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 flex-1 overflow-hidden">
          
          {/* Left / Center: Interactive Simulator Transcript */}
          <div className="md:col-span-2 border-r border-slate-800 flex flex-col bg-slate-950/60 p-4 space-y-3 overflow-hidden">
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-2">
              {(!simulation || simulation.steps.length === 0) ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-6 text-slate-500">
                  <Cpu className="w-12 h-12 text-slate-700 mb-2" />
                  <p className="text-xs">Haz clic en "Iniciar Simulación" para ejecutar el primer paso del BotDraft.</p>
                </div>
              ) : (
                simulation.steps.map((st, idx) => (
                  <div key={idx} className="space-y-2 border-b border-slate-800/80 pb-3">
                    {/* User Step */}
                    <div className="flex justify-end">
                      <div className="bg-indigo-950 border border-indigo-500/40 rounded-xl px-3 py-2 text-xs text-indigo-100 max-w-[80%]">
                        <span className="text-[10px] text-indigo-400 block font-mono">Paso {st.stepNumber} - Entrada Usuario</span>
                        {st.userInput}
                      </div>
                    </div>

                    {/* Bot Output Step */}
                    <div className="flex gap-2 items-start">
                      <div className="w-6 h-6 rounded-full bg-emerald-950 border border-emerald-500/40 text-emerald-400 flex items-center justify-center text-xs flex-shrink-0 mt-0.5">
                        <BotIcon className="w-3.5 h-3.5" />
                      </div>
                      <div className="bg-slate-900 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 space-y-2 flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] text-emerald-400 font-mono">Respuesta Canónica</span>
                          <span className="text-[10px] text-slate-500 font-mono">{st.branchTaken}</span>
                        </div>
                        <p>{st.botOutput}</p>

                        {/* Deterministic Input Validation Result */}
                        {st.inputValidation && (
                          <div
                            className={`p-2.5 rounded-xl border text-xs space-y-1 ${
                              st.inputValidation.valid
                                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-200'
                                : st.inputValidation.exhausted
                                ? 'bg-red-950/50 border-red-500/50 text-red-200'
                                : 'bg-amber-950/40 border-amber-500/40 text-amber-200'
                            }`}
                          >
                            <div className="flex items-center justify-between font-mono text-[11px] font-bold">
                              <span className="flex items-center gap-1.5">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                Validador Determinístico de Entrada (InputContract)
                              </span>
                              <span>
                                {st.inputValidation.valid
                                  ? '✅ ACEPTADO'
                                  : st.inputValidation.exhausted
                                  ? '⛔ INTENTOS AGOTADOS'
                                  : '⚠️ RECHAZADO (REINTENTO)'}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1 text-[10px]">
                              <div>
                                <span className="text-slate-400 block">Valor Original (Raw):</span>
                                <code className="text-slate-200 bg-slate-950 px-1 py-0.5 rounded font-mono">
                                  "{st.inputValidation.rawValue}"
                                </code>
                              </div>
                              <div>
                                <span className="text-slate-400 block">
                                  {st.inputValidation.valid ? 'Valor Normalizado:' : 'Código Error:'}
                                </span>
                                <code
                                  className={`px-1 py-0.5 rounded font-mono font-bold ${
                                    st.inputValidation.valid
                                      ? 'text-emerald-300 bg-emerald-950'
                                      : 'text-red-300 bg-red-950'
                                  }`}
                                >
                                  {st.inputValidation.valid
                                    ? JSON.stringify(st.inputValidation.normalizedValue)
                                    : st.inputValidation.errorCode}
                                </code>
                              </div>
                            </div>

                            {!st.inputValidation.valid && (
                              <div className="text-[10px] text-amber-200 font-medium pt-1">
                                Mensaje: {st.inputValidation.errorMessage} (Intento #{st.inputValidation.attemptNumber})
                              </div>
                            )}
                          </div>
                        )}
                        {st.actionsTriggered && st.actionsTriggered.length > 0 && (
                          <div className="pt-2 border-t border-slate-800 space-y-1">
                            <span className="text-[10px] text-slate-400 font-semibold block">Acciones Disparadas:</span>
                            <div className="flex flex-wrap gap-1">
                              {st.actionsTriggered.map((act, aIdx) => (
                                <span
                                  key={aIdx}
                                  className={`text-[10px] px-2 py-0.5 rounded font-mono border ${
                                    act.includes('SAFE_STUB')
                                      ? 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                                      : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                                  }`}
                                >
                                  {act}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Warnings */}
                        {st.warnings && st.warnings.length > 0 && (
                          <div className="p-2 rounded bg-amber-950/40 border border-amber-500/30 text-[10px] text-amber-300 space-y-0.5">
                            {st.warnings.map((w, wIdx) => (
                              <div key={wIdx} className="flex items-center gap-1">
                                <AlertTriangle className="w-3 h-3 text-amber-400 flex-shrink-0" />
                                <span>{w}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Input Form */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <input
                type="text"
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                placeholder={currentStep === 1 ? 'Iniciar simulación (Paso 1)' : 'Respuesta o consulta del usuario...'}
                className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleSend}
                disabled={isLoading}
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-medium transition-colors disabled:opacity-50"
              >
                {isLoading ? (
                  <Cpu className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{currentStep === 1 ? 'Iniciar' : 'Enviar'}</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Right: Simulation Report */}
          <div className="p-4 bg-slate-900/90 space-y-4 overflow-y-auto">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2 flex items-center justify-between">
              <span>Informe de Simulación</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            </h3>

            {report ? (
              <div className="space-y-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="text-slate-400 text-[11px]">Flujos Visitados</div>
                  <div className="font-mono text-emerald-400 font-semibold">{report.flowsVisited.length} Flujos</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="text-slate-400 text-[11px]">Pasos / Items Evaluados</div>
                  <div className="font-mono text-sky-400 font-semibold">{report.itemsVisited.length} Pasos</div>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="text-slate-400 text-[11px]">Acciones Disparadas</div>
                  <div className="font-mono text-indigo-400 font-semibold">{report.actionsTriggered.length} Acciones</div>
                </div>

                <div className="p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 space-y-1">
                  <div className="text-amber-400 font-semibold text-[11px] flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Advertencias ({report.warnings.length})</span>
                  </div>
                  {report.warnings.length === 0 ? (
                    <div className="text-slate-500 text-[10px]">Ninguna advertencia detectada.</div>
                  ) : (
                    report.warnings.map((w, idx) => (
                      <div key={idx} className="text-[10px] text-amber-200">
                        • {w}
                      </div>
                    ))
                  )}
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <div className="text-slate-400 text-[11px]">Protección Sensible (Safe Stubs)</div>
                  <div className="text-[10px] text-slate-300">
                    Las ejecuciones de escritura externa o transaccionales fueron protegidas con Safe Stubs para no alterar datos reales.
                  </div>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-slate-500 text-xs text-center">
                El informe se actualizará dinámicamente conforme avance la simulación.
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-950 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-medium transition-colors"
          >
            Cerrar Simulador
          </button>
        </div>

      </div>
    </div>
  );
}
