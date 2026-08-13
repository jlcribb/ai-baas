import React, { useState, useEffect } from 'react';
import {
  Organization,
  AutomationProject,
  Bot,
  MediaAsset,
  LogoMode,
  BotLogoDisplayMode,
  BotLogoSource,
  ResolvedBotBranding,
} from '../types';
import { resolveBotBranding, resolveEntityLogo } from '../lib/brandingResolver';
import { BrandingLogoBar } from './BrandingLogoBar';
import {
  X,
  Building2,
  Layers,
  Bot as BotIcon,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  ShieldCheck,
  Image as ImageIcon,
} from 'lucide-react';

interface BrandingModalProps {
  isOpen: boolean;
  onClose: () => void;
  organizations: Organization[];
  projects: AutomationProject[];
  bots: Bot[];
  mediaAssets: MediaAsset[];
  initialBotId?: string;
  initialProjectId?: string;
  initialOrganizationId?: string;
  onBrandingUpdated: () => void;
}

export const BrandingModal: React.FC<BrandingModalProps> = ({
  isOpen,
  onClose,
  organizations,
  projects,
  bots,
  mediaAssets,
  initialBotId,
  initialProjectId,
  initialOrganizationId,
  onBrandingUpdated,
}) => {
  const [activeTab, setActiveTab] = useState<'bot' | 'project' | 'organization'>('bot');

  // Selected Entities
  const [selectedBotId, setSelectedBotId] = useState<string>(initialBotId || bots[0]?.id || '');
  const [selectedProjectId, setSelectedProjectId] = useState<string>(
    initialProjectId || projects[0]?.id || ''
  );
  const [selectedOrgId, setSelectedOrgId] = useState<string>(
    initialOrganizationId || organizations[0]?.id || ''
  );

  // Form State for Bot Branding
  const [botLogoMode, setBotLogoMode] = useState<LogoMode>('GENERIC');
  const [botCustomUrl, setBotCustomUrl] = useState<string>('');
  const [botDisplayMode, setBotDisplayMode] = useState<BotLogoDisplayMode>('ALL');
  const [botSingleSource, setBotSingleSource] = useState<BotLogoSource>('BOT');

  // Form State for Project Branding
  const [prjLogoMode, setPrjLogoMode] = useState<LogoMode>('GENERIC');
  const [prjCustomUrl, setPrjCustomUrl] = useState<string>('');

  // Form State for Organization Branding
  const [orgLogoMode, setOrgLogoMode] = useState<LogoMode>('GENERIC');
  const [orgCustomUrl, setOrgCustomUrl] = useState<string>('');

  // Saving / Feedback State
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(
    null
  );

  useEffect(() => {
    if (initialBotId) {
      setActiveTab('bot');
      setSelectedBotId(initialBotId);
    } else if (initialProjectId) {
      setActiveTab('project');
      setSelectedProjectId(initialProjectId);
    } else if (initialOrganizationId) {
      setActiveTab('organization');
      setSelectedOrgId(initialOrganizationId);
    }
  }, [initialBotId, initialProjectId, initialOrganizationId, isOpen]);

  // Load Bot data
  useEffect(() => {
    const b = bots.find((item) => item.id === selectedBotId);
    if (b) {
      setBotLogoMode(b.branding?.logoMode || 'GENERIC');
      setBotCustomUrl(b.branding?.logoAssetRef || '');
      setBotDisplayMode(b.brandingPolicy?.displayMode || 'ALL');
      setBotSingleSource(b.brandingPolicy?.singleLogoSource || 'BOT');
    }
  }, [selectedBotId, bots]);

  // Load Project data
  useEffect(() => {
    const p = projects.find((item) => item.id === selectedProjectId);
    if (p) {
      setPrjLogoMode(p.branding?.logoMode || 'GENERIC');
      setPrjCustomUrl(p.branding?.logoAssetRef || '');
    }
  }, [selectedProjectId, projects]);

  // Load Org data
  useEffect(() => {
    const o = organizations.find((item) => item.id === selectedOrgId);
    if (o) {
      setOrgLogoMode(o.branding?.logoMode || 'GENERIC');
      setOrgCustomUrl(o.branding?.logoAssetRef || '');
    }
  }, [selectedOrgId, organizations]);

  if (!isOpen) return null;

  const currentBot = bots.find((b) => b.id === selectedBotId);
  const currentProject =
    projects.find((p) => p.id === (currentBot ? currentBot.projectId : selectedProjectId)) ||
    projects[0];
  const currentOrg =
    organizations.find(
      (o) => o.id === (currentBot ? currentBot.organizationId : selectedOrgId)
    ) || organizations[0];

  // Helper file uploader
  const handleFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    targetOrgId: string,
    setRefCallback: (ref: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
      const dataUri = reader.result as string;
      try {
        // Register MediaAsset on backend
        const res = await fetch('/api/media-assets', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            organizationId: targetOrgId,
            type: 'LOGO',
            storageRef: dataUri,
            originalFilename: file.name,
            mimeType: file.type,
            size: file.size,
          }),
        });
        const data = await res.json();
        if (data.success && data.mediaAsset) {
          setRefCallback(data.mediaAsset.id);
          setFeedback({
            type: 'success',
            message: `Archivo '${file.name}' cargado e inscrito en la Organización (${data.mediaAsset.id}).`,
          });
        }
      } catch (err: any) {
        setRefCallback(dataUri); // Fallback to raw data URI
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveBotBranding = async () => {
    if (!selectedBotId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/bots/${selectedBotId}/branding`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logoMode: botLogoMode,
          logoAssetRef: botCustomUrl,
          displayMode: botDisplayMode,
          singleLogoSource: botSingleSource,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({
          type: 'success',
          message: 'Identidad visual del Bot actualizada exitosamente con registro en auditoría.',
        });
        onBrandingUpdated();
      } else {
        setFeedback({ type: 'error', message: data.error || 'Error al guardar branding' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error de conexión' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProjectBranding = async () => {
    if (!selectedProjectId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/projects/${selectedProjectId}/branding`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logoMode: prjLogoMode,
          logoAssetRef: prjCustomUrl,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({
          type: 'success',
          message: 'Logo del Proyecto actualizado correctamente.',
        });
        onBrandingUpdated();
      } else {
        setFeedback({ type: 'error', message: data.error || 'Error al guardar branding' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error de conexión' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveOrgBranding = async () => {
    if (!selectedOrgId) return;
    setIsSaving(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/organizations/${selectedOrgId}/branding`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          logoMode: orgLogoMode,
          logoAssetRef: orgCustomUrl,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setFeedback({
          type: 'success',
          message: 'Logo de la Organización/Cliente actualizado correctamente.',
        });
        onBrandingUpdated();
      } else {
        setFeedback({ type: 'error', message: data.error || 'Error al guardar branding' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'Error de conexión' });
    } finally {
      setIsSaving(false);
    }
  };

  // Preview Bot Branding dynamically
  const previewBot: Bot = currentBot
    ? {
        ...currentBot,
        branding: { logoMode: botLogoMode, logoAssetRef: botCustomUrl },
        brandingPolicy: { displayMode: botDisplayMode, singleLogoSource: botSingleSource },
      }
    : {
        id: 'preview',
        projectId: selectedProjectId,
        organizationId: selectedOrgId,
        name: 'Bot Ejemplo',
        description: '',
        status: 'ACTIVE',
        createdAt: new Date().toISOString(),
        branding: { logoMode: botLogoMode, logoAssetRef: botCustomUrl },
        brandingPolicy: { displayMode: botDisplayMode, singleLogoSource: botSingleSource },
      };

  const previewProject: AutomationProject = currentProject
    ? {
        ...currentProject,
        branding: { logoMode: prjLogoMode, logoAssetRef: prjCustomUrl },
      }
    : {
        id: 'preview_prj',
        organizationId: selectedOrgId,
        name: 'Proyecto Ejemplo',
        description: '',
        category: ' atención_comercial',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        branding: { logoMode: prjLogoMode, logoAssetRef: prjCustomUrl },
      };

  const previewOrg: Organization = currentOrg
    ? {
        ...currentOrg,
        branding: { logoMode: orgLogoMode, logoAssetRef: orgCustomUrl },
      }
    : {
        id: 'preview_org',
        name: 'Organización Ejemplo',
        taxId: 'CL-000',
        plan: 'enterprise',
        status: 'active',
        createdAt: new Date().toISOString(),
        contactEmail: 'demo@org.com',
        branding: { logoMode: orgLogoMode, logoAssetRef: orgCustomUrl },
      };

  const previewResolvedBotBranding: ResolvedBotBranding = resolveBotBranding(
    previewBot,
    previewProject,
    previewOrg,
    mediaAssets
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 rounded-xl w-full max-w-4xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/80">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-indigo-500/10 border border-indigo-500/20 rounded-lg text-indigo-400">
              <ImageIcon className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white">
                Identidad Visual Jerárquica & Branding Multi-Tenant
              </h2>
              <p className="text-xs text-slate-400">
                Gestión independiente de logos (Cliente, Proyecto, Bot) y políticas de presentación.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-800 bg-slate-950 px-6">
          <button
            onClick={() => setActiveTab('bot')}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === 'bot'
                ? 'border-indigo-500 text-indigo-400 bg-slate-900/50'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <BotIcon className="w-4 h-4" />
            Nivel 3: BOT (Configuración y Política)
          </button>
          <button
            onClick={() => setActiveTab('project')}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === 'project'
                ? 'border-purple-500 text-purple-400 bg-slate-900/50'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            Nivel 2: PROJECT (Iniciativa)
          </button>
          <button
            onClick={() => setActiveTab('organization')}
            className={`flex items-center gap-2 py-3 px-4 text-sm font-medium border-b-2 transition ${
              activeTab === 'organization'
                ? 'border-blue-500 text-blue-400 bg-slate-900/50'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building2 className="w-4 h-4" />
            Nivel 1: ORGANIZATION (Cliente Tenant)
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {feedback && (
            <div
              className={`p-3.5 rounded-lg border flex items-center gap-3 text-sm ${
                feedback.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
              }`}
            >
              {feedback.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
              )}
              <span>{feedback.message}</span>
            </div>
          )}

          {/* TAB 1: BOT BRANDING & POLICY */}
          {activeTab === 'bot' && (
            <div className="space-y-6">
              {/* Target Selector */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Seleccionar Bot
                </label>
                <select
                  value={selectedBotId}
                  onChange={(e) => setSelectedBotId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-indigo-500"
                >
                  {bots.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.id})
                    </option>
                  ))}
                </select>
              </div>

              {/* Bot Logo Mode */}
              <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <BotIcon className="w-4 h-4 text-emerald-400" />
                  Modo de Logo Propio del Bot
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      botLogoMode === 'GENERIC'
                        ? 'bg-indigo-500/10 border-indigo-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="botLogoMode"
                      value="GENERIC"
                      checked={botLogoMode === 'GENERIC'}
                      onChange={() => setBotLogoMode('GENERIC')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">GENERIC LOGO</span>
                      <span className="text-xs text-slate-400">
                        Utiliza el identificador gráfico predeterminado para Bots.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      botLogoMode === 'CUSTOM'
                        ? 'bg-indigo-500/10 border-indigo-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="botLogoMode"
                      value="CUSTOM"
                      checked={botLogoMode === 'CUSTOM'}
                      onChange={() => setBotLogoMode('CUSTOM')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">CUSTOM LOGO</span>
                      <span className="text-xs text-slate-400">
                        Asigna un logo único o recurso multimedia particular para este Bot.
                      </span>
                    </div>
                  </label>
                </div>

                {botLogoMode === 'CUSTOM' && (
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs text-slate-400">
                      URL de Imagen o Referencia de MediaAsset
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://... o asset_logo_bot"
                        value={botCustomUrl}
                        onChange={(e) => setBotCustomUrl(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-indigo-500"
                      />
                      <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold cursor-pointer border border-slate-700">
                        <Upload className="w-3.5 h-3.5" />
                        Subir Imagen
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e,
                              currentBot?.organizationId || selectedOrgId,
                              setBotCustomUrl
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              {/* Bot Logo Display Policy */}
              <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 space-y-4">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200">
                    Política de Presentación Visual del Bot
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Define cómo se presentan las identidades visuales ante el usuario final del canal.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      botDisplayMode === 'ALL'
                        ? 'bg-indigo-500/10 border-indigo-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="botDisplayMode"
                      value="ALL"
                      checked={botDisplayMode === 'ALL'}
                      onChange={() => setBotDisplayMode('ALL')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">TODOS LOS LOGOS</span>
                      <span className="text-xs text-slate-400">
                        Muestra la secuencia completa: Organización → Proyecto → Bot.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      botDisplayMode === 'SINGLE'
                        ? 'bg-indigo-500/10 border-indigo-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="botDisplayMode"
                      value="SINGLE"
                      checked={botDisplayMode === 'SINGLE'}
                      onChange={() => setBotDisplayMode('SINGLE')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">UN ÚNICO LOGO</span>
                      <span className="text-xs text-slate-400">
                        Selecciona exclusivamente un nivel de la jerarquía visual para mostrar.
                      </span>
                    </div>
                  </label>
                </div>

                {botDisplayMode === 'SINGLE' && (
                  <div className="pt-2 space-y-2">
                    <label className="block text-xs font-semibold text-slate-300">
                      Seleccionar nivel de logo a mostrar:
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      <button
                        type="button"
                        onClick={() => setBotSingleSource('ORGANIZATION')}
                        className={`p-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition ${
                          botSingleSource === 'ORGANIZATION'
                            ? 'bg-blue-500/20 border-blue-500 text-blue-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Building2 className="w-3.5 h-3.5" />
                        ORGANIZATION
                      </button>

                      <button
                        type="button"
                        onClick={() => setBotSingleSource('PROJECT')}
                        className={`p-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition ${
                          botSingleSource === 'PROJECT'
                            ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Layers className="w-3.5 h-3.5" />
                        PROJECT
                      </button>

                      <button
                        type="button"
                        onClick={() => setBotSingleSource('BOT')}
                        className={`p-2.5 rounded-lg border text-xs font-medium flex items-center justify-center gap-2 transition ${
                          botSingleSource === 'BOT'
                            ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300'
                            : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <BotIcon className="w-3.5 h-3.5" />
                        BOT
                      </button>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveBotBranding}
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-sm rounded-lg transition shadow-lg shadow-indigo-600/20 disabled:opacity-50"
                >
                  {isSaving ? 'Guardando...' : 'Guardar Identidad del Bot'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: PROJECT BRANDING */}
          {activeTab === 'project' && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Seleccionar Proyecto
                </label>
                <select
                  value={selectedProjectId}
                  onChange={(e) => setSelectedProjectId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-purple-500"
                >
                  {projects.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <Layers className="w-4 h-4 text-purple-400" />
                  Logo de Proyecto
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      prjLogoMode === 'GENERIC'
                        ? 'bg-purple-500/10 border-purple-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="prjLogoMode"
                      value="GENERIC"
                      checked={prjLogoMode === 'GENERIC'}
                      onChange={() => setPrjLogoMode('GENERIC')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">GENERIC LOGO</span>
                      <span className="text-xs text-slate-400">
                        Iconografía estándar de proyecto en la plataforma.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      prjLogoMode === 'CUSTOM'
                        ? 'bg-purple-500/10 border-purple-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="prjLogoMode"
                      value="CUSTOM"
                      checked={prjLogoMode === 'CUSTOM'}
                      onChange={() => setPrjLogoMode('CUSTOM')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">CUSTOM LOGO</span>
                      <span className="text-xs text-slate-400">
                        Logo representativo de la iniciativa o solución.
                      </span>
                    </div>
                  </label>
                </div>

                {prjLogoMode === 'CUSTOM' && (
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs text-slate-400">
                      URL de Imagen o Referencia MediaAsset
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://... o asset_logo_proyecto"
                        value={prjCustomUrl}
                        onChange={(e) => setPrjCustomUrl(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-purple-500"
                      />
                      <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold cursor-pointer border border-slate-700">
                        <Upload className="w-3.5 h-3.5" />
                        Subir Imagen
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(
                              e,
                              currentProject?.organizationId || selectedOrgId,
                              setPrjCustomUrl
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveProjectBranding}
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold text-sm rounded-lg transition shadow-lg shadow-purple-600/20 disabled:opacity-50"
                >
                  {isSaving ? 'Guardando...' : 'Guardar Logo de Proyecto'}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: ORGANIZATION BRANDING */}
          {activeTab === 'organization' && (
            <div className="space-y-6">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Seleccionar Organización (Tenant)
                </label>
                <select
                  value={selectedOrgId}
                  onChange={(e) => setSelectedOrgId(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3.5 py-2.5 text-slate-100 text-sm focus:outline-none focus:border-blue-500"
                >
                  {organizations.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.name} ({o.id})
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-lg border border-slate-800 space-y-4">
                <h3 className="text-sm font-semibold text-slate-200 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-blue-400" />
                  Logo Institucional del Cliente
                </h3>

                <div className="grid grid-cols-2 gap-4">
                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      orgLogoMode === 'GENERIC'
                        ? 'bg-blue-500/10 border-blue-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="orgLogoMode"
                      value="GENERIC"
                      checked={orgLogoMode === 'GENERIC'}
                      onChange={() => setOrgLogoMode('GENERIC')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">GENERIC LOGO</span>
                      <span className="text-xs text-slate-400">
                        Icono genérico corporativo.
                      </span>
                    </div>
                  </label>

                  <label
                    className={`flex items-start gap-3 p-3.5 rounded-lg border cursor-pointer transition ${
                      orgLogoMode === 'CUSTOM'
                        ? 'bg-blue-500/10 border-blue-500/50 text-slate-100'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <input
                      type="radio"
                      name="orgLogoMode"
                      value="CUSTOM"
                      checked={orgLogoMode === 'CUSTOM'}
                      onChange={() => setOrgLogoMode('CUSTOM')}
                      className="mt-1"
                    />
                    <div>
                      <span className="font-semibold text-sm block">CUSTOM LOGO</span>
                      <span className="text-xs text-slate-400">
                        Isotipo o marca oficial del cliente contratante.
                      </span>
                    </div>
                  </label>
                </div>

                {orgLogoMode === 'CUSTOM' && (
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs text-slate-400">
                      URL de Imagen o Referencia MediaAsset
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="https://... o asset_logo_clinica"
                        value={orgCustomUrl}
                        onChange={(e) => setOrgCustomUrl(e.target.value)}
                        className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
                      />
                      <label className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-xs font-semibold cursor-pointer border border-slate-700">
                        <Upload className="w-3.5 h-3.5" />
                        Subir Imagen
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleFileUpload(e, selectedOrgId, setOrgCustomUrl)}
                        />
                      </label>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveOrgBranding}
                  disabled={isSaving}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm rounded-lg transition shadow-lg shadow-blue-600/20 disabled:opacity-50"
                >
                  {isSaving ? 'Guardando...' : 'Guardar Logo de Organización'}
                </button>
              </div>
            </div>
          )}

          {/* LIVE CANONICAL BRANDING PREVIEW PANEL */}
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                <Eye className="w-4 h-4 text-indigo-400" />
                Vista Previa Canónica (BrandingResolver Outcome)
              </div>
              <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-medium">
                <ShieldCheck className="w-3.5 h-3.5" />
                Validación Multi-Tenant Aislada
              </div>
            </div>

            <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800/80">
              <BrandingLogoBar resolved={previewResolvedBotBranding} size="md" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
