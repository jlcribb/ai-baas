import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { VisionGovernanceModal } from './components/VisionGovernanceModal';
import { TenantsManager } from './components/TenantsManager';
import { ProjectsManager } from './components/ProjectsManager';
import { FactoryRunner } from './components/FactoryRunner';
import { BotsCatalog } from './components/BotsCatalog';
import { RuntimeSimulator } from './components/RuntimeSimulator';
import { AnalyticsDashboard } from './components/AnalyticsDashboard';
import { AuditSecurity } from './components/AuditSecurity';
import { NewOrganizationModal } from './components/NewOrganizationModal';
import { NewProjectModal } from './components/NewProjectModal';
import { BrandingModal } from './components/BrandingModal';

import { ContextManager } from './components/ContextManager';
import { BotDraftEditor } from './components/BotDraftEditor';

import {
  Organization,
  User,
  AutomationProject,
  Requirement,
  KnowledgeSource,
  Bot,
  BotVersion,
  BotDeployment,
  FactoryAgentExecution,
  QASecurityReport,
  Approval,
  Conversation,
  Message,
  PlatformEvent,
  Usage,
  Quota,
  AuditLog,
  MediaAsset,
  BrandingConfig,
  BotBrandingPolicy,
  OrganizationContext,
  ProjectObjective,
  BotObjective,
  BotDraft,
  SimulationRun,
  BotSpecification,
} from './types';

export default function App() {
  const [activeTab, setActiveTab] = useState('tenants');
  const [isVisionOpen, setIsVisionOpen] = useState(false);

  // User state
  const [currentUser, setCurrentUser] = useState<User>({
    id: 'user_admin',
    email: 'admin@ai-baas.io',
    name: 'Carlos Mendoza (Gobernanza AI-BaaS)',
    role: 'platform_admin',
  });

  const [selectedOrgId, setSelectedOrgId] = useState('org_01');

  // Backend state
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [projects, setProjects] = useState<AutomationProject[]>([]);
  const [requirements, setRequirements] = useState<Requirement[]>([]);
  const [knowledgeSources, setKnowledgeSources] = useState<KnowledgeSource[]>([]);
  const [bots, setBots] = useState<Bot[]>([]);
  const [botVersions, setBotVersions] = useState<BotVersion[]>([]);
  const [deployments, setDeployments] = useState<BotDeployment[]>([]);
  const [executions, setExecutions] = useState<FactoryAgentExecution[]>([]);
  const [qaReports, setQaReports] = useState<QASecurityReport[]>([]);
  const [approvals, setApprovals] = useState<Approval[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Record<string, Message[]>>({});
  const [events, setEvents] = useState<PlatformEvent[]>([]);
  const [usages, setUsages] = useState<Record<string, Usage>>({});
  const [quotas, setQuotas] = useState<Record<string, Quota>>({});
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);

  // Contextual Generation states
  const [organizationContexts, setOrganizationContexts] = useState<OrganizationContext[]>([]);
  const [projectObjectives, setProjectObjectives] = useState<ProjectObjective[]>([]);
  const [botObjectives, setBotObjectives] = useState<BotObjective[]>([]);
  const [botDrafts, setBotDrafts] = useState<BotDraft[]>([]);
  const [simulationRuns, setSimulationRuns] = useState<SimulationRun[]>([]);

  const [isFactoryRunning, setIsFactoryRunning] = useState(false);

  // Modals state
  const [isCreateOrgModalOpen, setIsCreateOrgModalOpen] = useState(false);
  const [isCreatePrjModalOpen, setIsCreatePrjModalOpen] = useState(false);
  const [isBrandingModalOpen, setIsBrandingModalOpen] = useState(false);
  const [selectedBotIdForBranding, setSelectedBotIdForBranding] = useState<string | undefined>(undefined);
  const [simulatorBotId, setSimulatorBotId] = useState<string | undefined>(undefined);

  // Fetch full state from backend API
  const fetchState = async () => {
    try {
      const res = await fetch('/api/state');
      if (res.ok) {
        const data = await res.json();
        setOrganizations(data.organizations || []);
        setProjects(data.projects || []);
        setRequirements(data.requirements || []);
        setKnowledgeSources(data.knowledgeSources || []);
        setBots(data.bots || []);
        setBotVersions(data.botVersions || []);
        setDeployments(data.deployments || []);
        setExecutions(data.executions || []);
        setQaReports(data.qaReports || []);
        setApprovals(data.approvals || []);
        setConversations(data.conversations || []);
        setMessages(data.messages || {});
        setEvents(data.events || []);
        setUsages(data.usages || {});
        setQuotas(data.quotas || {});
        setAuditLogs(data.auditLogs || []);
        setMediaAssets(data.mediaAssets || []);
        setOrganizationContexts(data.organizationContexts || []);
        setProjectObjectives(data.projectObjectives || []);
        setBotObjectives(data.botObjectives || []);
        setBotDrafts(data.botDrafts || []);
        setSimulationRuns(data.simulationRuns || []);
      }
    } catch (err) {
      console.error('Error fetching state:', err);
    }
  };

  useEffect(() => {
    fetchState();
  }, []);

  // API Call Handlers
  const handleCreateOrganization = async (orgData: {
    name: string;
    taxId: string;
    plan: 'starter' | 'pro' | 'enterprise';
    contactEmail: string;
  }) => {
    try {
      const res = await fetch('/api/organizations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...orgData, actorEmail: currentUser.email }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error creating org:', err);
    }
  };

  const handleCreateProject = async (prjData: {
    organizationId: string;
    name: string;
    description: string;
    category: any;
  }) => {
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...prjData, actorEmail: currentUser.email }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error creating project:', err);
    }
  };

  const handleAddRequirement = async (
    projectId: string,
    title: string,
    description: string,
    priority: string
  ) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/requirements`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, description, priority }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error adding requirement:', err);
    }
  };

  const handleAddKnowledge = async (
    projectId: string,
    name: string,
    content: string
  ) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/knowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, content }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error adding knowledge:', err);
    }
  };

  const handleRunFactoryPipeline = async (projectId: string) => {
    setIsFactoryRunning(true);
    setActiveTab('factory');
    try {
      const res = await fetch('/api/factory/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId, actorEmail: currentUser.email }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error running factory:', err);
    } finally {
      setIsFactoryRunning(false);
    }
  };

  const handleSendMessageToBot = async (
    botId: string,
    messageText: string,
    conversationId?: string
  ) => {
    const res = await fetch(`/api/bots/${botId}/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messageText,
        conversationId,
        contactName: currentUser.name,
      }),
    });
    const data = await res.json();
    await fetchState();
    return data;
  };

  const handleDecideApproval = async (
    approvalId: string,
    status: 'approved' | 'rejected',
    comments: string
  ) => {
    try {
      const res = await fetch(`/api/approvals/${approvalId}/decide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          comments,
          actorEmail: currentUser.email,
        }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error deciding approval:', err);
    }
  };

  const handleOpenSimulatorForBot = (botId: string) => {
    setSimulatorBotId(botId);
    setActiveTab('simulator');
  };

  const handleOpenBrandingForBot = (botId: string) => {
    setSelectedBotIdForBranding(botId);
    setIsBrandingModalOpen(true);
  };

  const handleUpdateOrganizationBranding = async (orgId: string, branding: BrandingConfig) => {
    try {
      const res = await fetch(`/api/organizations/${orgId}/branding`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ branding, actorEmail: currentUser.email }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error updating org branding:', err);
    }
  };

  const handleUpdateProjectBranding = async (projectId: string, branding: BrandingConfig) => {
    try {
      const res = await fetch(`/api/projects/${projectId}/branding`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ branding, actorEmail: currentUser.email }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error updating project branding:', err);
    }
  };

  const handleUpdateBotBranding = async (
    botId: string,
    branding: BrandingConfig,
    policy?: BotBrandingPolicy
  ) => {
    try {
      const res = await fetch(`/api/bots/${botId}/branding`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ branding, brandingPolicy: policy, actorEmail: currentUser.email }),
      });
      if (res.ok) {
        await fetchState();
      }
    } catch (err) {
      console.error('Error updating bot branding:', err);
    }
  };

  const handleUploadMediaAsset = async (assetData: {
    organizationId: string;
    filename: string;
    dataUrl: string;
    mimeType: string;
  }) => {
    try {
      const res = await fetch('/api/media-assets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...assetData, actorEmail: currentUser.email }),
      });
      if (res.ok) {
        const created = await res.json();
        await fetchState();
        return created as MediaAsset;
      }
    } catch (err) {
      console.error('Error uploading media asset:', err);
    }
    return undefined;
  };

  // Contextual Generation Handlers
  const handleSaveOrgContext = async (orgId: string, data: Partial<OrganizationContext>) => {
    const res = await fetch(`/api/organizations/${orgId}/context`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, actorEmail: currentUser.email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save organization context');
    }
    await fetchState();
  };

  const handleSaveProjectObjective = async (projectId: string, data: Partial<ProjectObjective>) => {
    const res = await fetch(`/api/projects/${projectId}/objective`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, actorEmail: currentUser.email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save project objective');
    }
    await fetchState();
  };

  const handleSaveBotObjective = async (botId: string, data: Partial<BotObjective>) => {
    const res = await fetch(`/api/bots/${botId}/objective`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, actorEmail: currentUser.email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to save bot objective');
    }
    await fetchState();
  };

  const handleGenerateDraft = async (botId: string) => {
    const res = await fetch(`/api/bots/${botId}/drafts`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorEmail: currentUser.email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to generate BotDraft');
    }
    await fetchState();
    setActiveTab('drafts');
  };

  const handleUpdateDraft = async (draftId: string, data: Partial<BotDraft>) => {
    const res = await fetch(`/api/bot-drafts/${draftId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, actorEmail: currentUser.email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to update draft');
    }
    await fetchState();
  };

  const handleRunSimulationStep = async (
    draftId: string,
    userInput: string,
    stepNumber: number
  ) => {
    const res = await fetch(`/api/bot-drafts/${draftId}/simulations`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userInput, currentStepNumber: stepNumber, actorEmail: currentUser.email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to run simulation step');
    }
    const data = await res.json();
    await fetchState();
    return { simulationRun: data.simulationRun, report: data.report };
  };

  const handleGetSpecification = async (draftId: string): Promise<BotSpecification> => {
    const res = await fetch(`/api/bot-drafts/${draftId}/specification`);
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to fetch specification');
    }
    const data = await res.json();
    return data.specification;
  };

  const handleApproveToVersion = async (draftId: string) => {
    const res = await fetch(`/api/bot-drafts/${draftId}/approve-to-version`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ actorEmail: currentUser.email }),
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.error || 'Failed to approve draft');
    }
    await fetchState();
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col justify-between">
      <div>
        <Header
          currentUser={currentUser}
          onUserChange={(u) => {
            setCurrentUser(u);
            if (u.organizationId) setSelectedOrgId(u.organizationId);
          }}
          organizations={organizations}
          selectedOrgId={selectedOrgId}
          onSelectOrg={setSelectedOrgId}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenVision={() => setIsVisionOpen(true)}
          onOpenBranding={() => setIsBrandingModalOpen(true)}
        />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {activeTab === 'tenants' && (
            <TenantsManager
              organizations={organizations}
              usages={usages}
              quotas={quotas}
              selectedOrgId={selectedOrgId}
              onSelectOrg={setSelectedOrgId}
              currentUser={currentUser}
              onOpenCreateModal={() => setIsCreateOrgModalOpen(true)}
            />
          )}

          {activeTab === 'projects' && (
            <ProjectsManager
              projects={projects}
              requirements={requirements}
              knowledgeSources={knowledgeSources}
              selectedOrgId={selectedOrgId}
              organizations={organizations}
              currentUser={currentUser}
              onOpenCreateProjectModal={() => setIsCreatePrjModalOpen(true)}
              onRunFactoryPipeline={handleRunFactoryPipeline}
              isFactoryRunning={isFactoryRunning}
              onAddRequirement={handleAddRequirement}
              onAddKnowledge={handleAddKnowledge}
            />
          )}

          {activeTab === 'context' && (
            <ContextManager
              organizations={organizations}
              projects={projects}
              bots={bots}
              selectedOrgId={selectedOrgId}
              organizationContexts={organizationContexts}
              projectObjectives={projectObjectives}
              botObjectives={botObjectives}
              onSaveOrgContext={handleSaveOrgContext}
              onSaveProjectObjective={handleSaveProjectObjective}
              onSaveBotObjective={handleSaveBotObjective}
              onGenerateDraft={handleGenerateDraft}
            />
          )}

          {activeTab === 'drafts' && (
            <BotDraftEditor
              bots={bots}
              selectedBotId={bots.find((b) => b.organizationId === selectedOrgId)?.id || bots[0]?.id || ''}
              drafts={botDrafts}
              onGenerateDraft={handleGenerateDraft}
              onUpdateDraft={handleUpdateDraft}
              onRunSimulationStep={handleRunSimulationStep}
              onGetSpecification={handleGetSpecification}
              onApproveToVersion={handleApproveToVersion}
            />
          )}

          {activeTab === 'factory' && (
            <FactoryRunner
              executions={executions}
              qaReports={qaReports}
              projects={projects}
              botVersions={botVersions}
              bots={bots}
              isFactoryRunning={isFactoryRunning}
              onRunFactoryPipeline={handleRunFactoryPipeline}
              selectedOrgId={selectedOrgId}
            />
          )}

          {activeTab === 'bots' && (
            <BotsCatalog
              bots={bots}
              botVersions={botVersions}
              approvals={approvals}
              deployments={deployments}
              currentUser={currentUser}
              selectedOrgId={selectedOrgId}
              organizations={organizations}
              projects={projects}
              mediaAssets={mediaAssets}
              onDecideApproval={handleDecideApproval}
              onOpenSimulatorForBot={handleOpenSimulatorForBot}
              onOpenBrandingForBot={handleOpenBrandingForBot}
            />
          )}

          {activeTab === 'simulator' && (
            <RuntimeSimulator
              bots={bots}
              selectedBotId={simulatorBotId}
              messages={messages}
              conversations={conversations}
              onSendMessage={handleSendMessageToBot}
              selectedOrgId={selectedOrgId}
              organizations={organizations}
              projects={projects}
              mediaAssets={mediaAssets}
              onOpenBrandingForBot={handleOpenBrandingForBot}
            />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsDashboard
              events={events}
              usages={usages}
              quotas={quotas}
              organizations={organizations}
              selectedOrgId={selectedOrgId}
            />
          )}

          {activeTab === 'audit' && (
            <AuditSecurity
              auditLogs={auditLogs}
              organizations={organizations}
              selectedOrgId={selectedOrgId}
            />
          )}
        </main>
      </div>

      {/* Footer */}
      <footer className="border-t border-slate-800/80 bg-slate-900/40 py-6 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>AI-BaaS Platform — PaaS Multi-Tenant para la Producción y Operación de Bots</span>
          <span className="font-mono text-slate-400">Gobernanza: Administrador Global • Gemini 3.6 Flash Engine</span>
        </div>
      </footer>

      {/* Vision & Governance Modal */}
      <VisionGovernanceModal
        isOpen={isVisionOpen}
        onClose={() => setIsVisionOpen(false)}
      />

      {/* New Tenant Modal */}
      <NewOrganizationModal
        isOpen={isCreateOrgModalOpen}
        onClose={() => setIsCreateOrgModalOpen(false)}
        onSubmit={handleCreateOrganization}
      />

      {/* New Project Modal */}
      <NewProjectModal
        isOpen={isCreatePrjModalOpen}
        onClose={() => setIsCreatePrjModalOpen(false)}
        organizations={organizations}
        selectedOrgId={selectedOrgId}
        onSubmit={handleCreateProject}
      />

      {/* Hierarchical Branding Modal */}
      <BrandingModal
        isOpen={isBrandingModalOpen}
        onClose={() => {
          setIsBrandingModalOpen(false);
          setSelectedBotIdForBranding(undefined);
        }}
        organizations={organizations}
        projects={projects}
        bots={bots}
        mediaAssets={mediaAssets}
        selectedOrgId={selectedOrgId}
        selectedBotId={selectedBotIdForBranding}
        onUpdateOrgBranding={handleUpdateOrganizationBranding}
        onUpdateProjectBranding={handleUpdateProjectBranding}
        onUpdateBotBranding={handleUpdateBotBranding}
        onUploadMediaAsset={handleUploadMediaAsset}
      />
    </div>
  );
}
