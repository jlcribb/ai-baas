import React, { useState } from 'react';
import {
  Layers,
  Plus,
  FileText,
  ShieldAlert,
  Sparkles,
  BookOpen,
  CheckCircle,
  Clock,
  ChevronRight,
  Database,
  Upload,
} from 'lucide-react';
import {
  AutomationProject,
  Requirement,
  KnowledgeSource,
  Organization,
  User,
} from '../types';

interface ProjectsManagerProps {
  projects: AutomationProject[];
  requirements: Requirement[];
  knowledgeSources: KnowledgeSource[];
  selectedOrgId: string;
  organizations: Organization[];
  currentUser: User;
  onOpenCreateProjectModal: () => void;
  onRunFactoryPipeline: (projectId: string) => void;
  isFactoryRunning: boolean;
  onAddRequirement: (projectId: string, title: string, description: string, priority: string) => void;
  onAddKnowledge: (projectId: string, name: string, content: string) => void;
}

export const ProjectsManager: React.FC<ProjectsManagerProps> = ({
  projects,
  requirements,
  knowledgeSources,
  selectedOrgId,
  organizations,
  currentUser,
  onOpenCreateProjectModal,
  onRunFactoryPipeline,
  isFactoryRunning,
  onAddRequirement,
  onAddKnowledge,
}) => {
  const [activeProjectId, setActiveProjectId] = useState<string>(projects[0]?.id || '');

  // Filter projects by active tenant
  const filteredProjects = projects.filter((p) => p.organizationId === selectedOrgId);
  const activeProject = projects.find((p) => p.id === activeProjectId) || filteredProjects[0];

  const projectReqs = requirements.filter((r) => r.projectId === activeProject?.id);
  const projectKs = knowledgeSources.filter((k) => k.projectId === activeProject?.id);

  // Modal forms state
  const [showReqModal, setShowReqModal] = useState(false);
  const [reqTitle, setReqTitle] = useState('');
  const [reqDesc, setReqDesc] = useState('');
  const [reqPriority, setReqPriority] = useState('high');

  const [showKsModal, setShowKsModal] = useState(false);
  const [ksName, setKsName] = useState('');
  const [ksContent, setKsContent] = useState('');

  const handleAddReqSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !reqTitle) return;
    onAddRequirement(activeProject.id, reqTitle, reqDesc, reqPriority);
    setReqTitle('');
    setReqDesc('');
    setShowReqModal(false);
  };

  const handleAddKsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProject || !ksName) return;
    onAddKnowledge(activeProject.id, ksName, ksContent);
    setKsName('');
    setKsContent('');
    setShowKsModal(false);
  };

  const activeOrg = organizations.find((o) => o.id === selectedOrgId);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur">
        <div>
          <div className="flex items-center space-x-2">
            <Layers className="w-6 h-6 text-indigo-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Proyectos de Automatización
            </h1>
            <span className="px-2.5 py-0.5 text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 rounded-full">
              {activeOrg?.name || 'Tenant'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Cada cliente solicita proyectos con requerimientos y conocimiento. La fábrica interna transforma estas necesidades en Bots operativos.
          </p>
        </div>

        <button
          onClick={onOpenCreateProjectModal}
          className="flex items-center justify-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition"
        >
          <Plus className="w-4 h-4" />
          <span>Nuevo Proyecto de Automatización</span>
        </button>
      </div>

      {/* Main Layout: Left Projects List, Right Project Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Projects Sidebar */}
        <div className="space-y-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 px-1">
            Iniciativas del Cliente ({filteredProjects.length})
          </h3>

          {filteredProjects.length === 0 ? (
            <div className="p-6 text-center bg-slate-900/40 rounded-xl border border-slate-800 text-slate-500 text-xs">
              No hay proyectos para este cliente. Haz clic en "Nuevo Proyecto".
            </div>
          ) : (
            filteredProjects.map((prj) => {
              const isSelected = prj.id === activeProject?.id;
              return (
                <div
                  key={prj.id}
                  onClick={() => setActiveProjectId(prj.id)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-slate-900 border-indigo-500 shadow-lg text-white'
                      : 'bg-slate-900/40 border-slate-800 text-slate-300 hover:bg-slate-900'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] uppercase font-bold text-indigo-400 tracking-wider">
                      {prj.category.replace('_', ' ')}
                    </span>
                    <span
                      className={`px-2 py-0.5 text-[10px] font-bold rounded-full uppercase ${
                        prj.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : prj.status === 'in_factory'
                          ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {prj.status}
                    </span>
                  </div>
                  <h4 className="font-bold text-sm text-white">{prj.name}</h4>
                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">{prj.description}</p>
                </div>
              );
            })
          )}
        </div>

        {/* Project Details Workspace */}
        {activeProject ? (
          <div className="lg:col-span-2 space-y-6">
            {/* Project Header Banner & Run Factory CTA */}
            <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 p-6 rounded-2xl border border-indigo-500/30 relative overflow-hidden shadow-xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold uppercase text-indigo-400 tracking-wider">
                      Proyecto Seleccionado
                    </span>
                    <span
                      className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded font-bold ${
                        activeProject.branding?.logoMode === 'CUSTOM'
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-slate-800 text-slate-400 border border-slate-700'
                      }`}
                    >
                      {activeProject.branding?.logoMode === 'CUSTOM' ? 'CUSTOM LOGO' : 'GENERIC LOGO'}
                    </span>
                  </div>

                  <div className="flex items-center gap-3">
                    {activeProject.branding?.logoMode === 'CUSTOM' && activeProject.branding.logoAssetRef && (
                      <img
                        src={activeProject.branding.logoAssetRef}
                        alt={`Logo de ${activeProject.name}`}
                        className="w-10 h-10 rounded-lg object-cover border border-slate-700 bg-slate-900"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    )}
                    <h2 className="text-xl font-bold text-white">{activeProject.name}</h2>
                  </div>

                  <p className="text-xs text-slate-300">{activeProject.description}</p>
                </div>

                <button
                  onClick={() => onRunFactoryPipeline(activeProject.id)}
                  disabled={isFactoryRunning}
                  className={`flex items-center space-x-2 px-5 py-3 rounded-xl font-bold text-xs shadow-xl transition-all ${
                    isFactoryRunning
                      ? 'bg-purple-900/50 text-purple-300 cursor-not-allowed border border-purple-500/30'
                      : 'bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white shadow-purple-600/20 hover:scale-105'
                  }`}
                >
                  <Sparkles className="w-4 h-4 text-purple-300 animate-pulse" />
                  <span>{isFactoryRunning ? 'Procesando en Fábrica...' : 'Activar Fábrica (FactoryAgents)'}</span>
                </button>
              </div>
            </div>

            {/* Requirements Section */}
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <FileText className="w-5 h-5 text-indigo-400" />
                  <h3 className="font-bold text-white text-sm">
                    Requerimientos del Proyecto ({projectReqs.length})
                  </h3>
                </div>
                <button
                  onClick={() => setShowReqModal(true)}
                  className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-indigo-300 px-3 py-1.5 rounded-lg border border-slate-700 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar Requerimiento</span>
                </button>
              </div>

              {projectReqs.length === 0 ? (
                <div className="p-4 text-center bg-slate-950/40 rounded-xl text-xs text-slate-500">
                  Sin requerimientos. Agrega uno para guiar a los FactoryAgents.
                </div>
              ) : (
                <div className="space-y-3">
                  {projectReqs.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex items-start justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center space-x-2 mb-1">
                          <span
                            className={`px-2 py-0.5 text-[9px] uppercase font-bold rounded-full ${
                              req.priority === 'high'
                                ? 'bg-red-500/20 text-red-300 border border-red-500/30'
                                : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                            }`}
                          >
                            Prioridad {req.priority}
                          </span>
                          <span className="text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                            {req.type}
                          </span>
                        </div>
                        <h4 className="font-bold text-xs text-slate-200">{req.title}</h4>
                        <p className="text-xs text-slate-400 mt-1">{req.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Knowledge Sources Section */}
            <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <Database className="w-5 h-5 text-purple-400" />
                  <h3 className="font-bold text-white text-sm">
                    Fuentes de Conocimiento Ingeridas ({projectKs.length})
                  </h3>
                </div>
                <button
                  onClick={() => setShowKsModal(true)}
                  className="flex items-center space-x-1.5 text-xs bg-slate-800 hover:bg-slate-700 text-purple-300 px-3 py-1.5 rounded-lg border border-slate-700 transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Cargar Conocimiento</span>
                </button>
              </div>

              {projectKs.length === 0 ? (
                <div className="p-4 text-center bg-slate-950/40 rounded-xl text-xs text-slate-500">
                  No hay documentos ni FAQs cargados.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {projectKs.map((ks) => (
                    <div
                      key={ks.id}
                      className="p-3.5 bg-slate-950/80 rounded-xl border border-slate-800 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1">
                          <span className="font-bold text-slate-200 truncate">{ks.name}</span>
                          <span className="text-[10px] font-mono text-slate-500">{ks.tokenCount} tokens</span>
                        </div>
                        <p className="text-xs text-slate-400 line-clamp-3 mt-1 bg-slate-900/90 p-2 rounded border border-slate-800/80 font-mono text-[11px]">
                          {ks.content}
                        </p>
                      </div>
                      <div className="mt-3 flex items-center justify-between text-[10px] text-emerald-400 font-medium">
                        <span className="flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" /> Ingerido OK
                        </span>
                        <span className="text-slate-500">{new Date(ks.updatedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-slate-900/40 p-12 rounded-2xl border border-slate-800 text-center text-slate-400">
            Selecciona un proyecto a la izquierda.
          </div>
        )}
      </div>

      {/* Add Requirement Modal */}
      {showReqModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddReqSubmit}
            className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full space-y-4 text-slate-100 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-white">Agregar Requerimiento al Proyecto</h3>
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Título del Requerimiento</label>
              <input
                type="text"
                required
                value={reqTitle}
                onChange={(e) => setReqTitle(e.target.value)}
                placeholder="Ej: Validación de RUT antes de agendar"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Descripción / Regla</label>
              <textarea
                required
                rows={3}
                value={reqDesc}
                onChange={(e) => setReqDesc(e.target.value)}
                placeholder="Especifica detalladamente cómo debe responder o actuar el Bot..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Prioridad</label>
              <select
                value={reqPriority}
                onChange={(e) => setReqPriority(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="high">Alta (Crítica / Seguridad)</option>
                <option value="medium">Media (Comportamiento habitual)</option>
                <option value="low">Baja (Opcional)</option>
              </select>
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowReqModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-xl text-xs font-bold text-white"
              >
                Guardar Requerimiento
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add Knowledge Modal */}
      {showKsModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAddKsSubmit}
            className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-lg w-full space-y-4 text-slate-100 shadow-2xl"
          >
            <h3 className="text-lg font-bold text-white">Cargar Conocimiento al Proyecto</h3>
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Nombre de la Fuente / Documento</label>
              <input
                type="text"
                required
                value={ksName}
                onChange={(e) => setKsName(e.target.value)}
                placeholder="Ej: Catalogo_Servicios_2026.pdf"
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-300 block mb-1">Contenido de Conocimiento</label>
              <textarea
                required
                rows={6}
                value={ksContent}
                onChange={(e) => setKsContent(e.target.value)}
                placeholder="Pega aquí el texto extraído del manual, preguntas frecuentes o guía operativa..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-purple-500 font-mono text-[11px]"
              />
            </div>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setShowKsModal(false)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 rounded-xl text-xs text-slate-300"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-purple-600 hover:bg-purple-500 rounded-xl text-xs font-bold text-white"
              >
                Ingerir Conocimiento
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
