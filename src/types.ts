/**
 * AI-BaaS Platform Domain Model Types
 * Based on foundational vision: Multi-Tenant PaaS for Bot Production & Operation
 */

export type PlanType = 'starter' | 'pro' | 'enterprise';

export type LogoMode = 'GENERIC' | 'CUSTOM';

export interface BrandingConfig {
  logoMode: LogoMode;
  logoAssetRef?: string;
}

export type BotLogoDisplayMode = 'ALL' | 'SINGLE';
export type BotLogoSource = 'ORGANIZATION' | 'PROJECT' | 'BOT';

export interface BotBrandingPolicy {
  displayMode: BotLogoDisplayMode;
  singleLogoSource?: BotLogoSource; // Mandatory when displayMode === 'SINGLE'
}

export type MediaAssetType = 'LOGO' | 'IMAGE' | 'DOCUMENT' | 'OTHER';

export interface MediaAsset {
  id: string;
  organizationId: string;
  type: MediaAssetType;
  storageRef: string;
  mimeType: string;
  originalFilename: string;
  size: number;
  checksum?: string;
  createdAt: string;
  createdBy: string;
}

export interface ResolvedLogo {
  source: BotLogoSource;
  mode: LogoMode;
  url: string;
  label: string;
  altText: string;
}

export interface ResolvedBotBranding {
  displayMode: BotLogoDisplayMode;
  singleLogoSource?: BotLogoSource;
  logos: ResolvedLogo[];
}

export interface Organization {
  id: string;
  name: string;
  taxId: string;
  plan: PlanType;
  status: 'active' | 'suspended';
  createdAt: string;
  contactEmail: string;
  branding?: BrandingConfig;
}

export type UserRole = 'platform_admin' | 'org_admin' | 'org_viewer';

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  organizationId?: string; // Null if platform_admin
  avatarUrl?: string;
}

export interface AutomationProject {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  category: ' atención_comercial' | 'turnos_citas' | 'soporte_tecnico' | 'capacitacion' | 'lead_generation' | 'protocolos_internos';
  status: 'planning' | 'in_factory' | 'ready_for_review' | 'active' | 'archived';
  createdAt: string;
  updatedAt: string;
  branding?: BrandingConfig;
}

export interface Requirement {
  id: string;
  projectId: string;
  title: string;
  description: string;
  type: 'functional' | 'non_functional' | 'security' | 'compliance';
  priority: 'high' | 'medium' | 'low';
  createdAt: string;
}

export interface KnowledgeSource {
  id: string;
  projectId: string;
  name: string;
  type: 'document' | 'faq' | 'url' | 'catalog';
  content: string;
  tokenCount: number;
  status: 'ingested' | 'processing' | 'failed';
  updatedAt: string;
}

export type BotLifecycleStatus =
  | 'REQUESTED'
  | 'IN_DESIGN'
  | 'IN_BUILD'
  | 'IN_QA'
  | 'READY_FOR_REVIEW'
  | 'CLIENT_REVIEW'
  | 'APPROVED'
  | 'DELIVERED'
  | 'ACTIVE'
  | 'NEEDS_CHANGES'
  | 'SUSPENDED'
  | 'ARCHIVED';

export interface DeterministicRule {
  id: string;
  triggerPattern: string;
  exactResponse: string;
  action?: string;
}

export interface FlowNode {
  id: string;
  type: 'message' | 'question' | 'condition' | 'tool_call' | 'human_handoff';
  content: string;
  options?: string[];
  next?: string;
}

export interface Flow {
  id: string;
  name: string;
  triggerIntent: string;
  nodes: FlowNode[];
}

export interface BotVersion {
  id: string;
  botId: string;
  versionNumber: number;
  systemPrompt: string;
  flows: Flow[];
  deterministicRules: DeterministicRule[];
  knowledgeSourceIds: string[];
  modelConfiguration: {
    modelName: string;
    temperature: number;
    thinkingLevel?: string;
  };
  brandingPolicy?: BotBrandingPolicy;
  createdAt: string;
}

export interface BotDeployment {
  id: string;
  botId: string;
  versionId: string;
  channel: 'whatsapp_qr' | 'whatsapp_meta' | 'web_widget' | 'telegram';
  environment: 'sandbox' | 'production';
  status: 'active' | 'inactive';
  webhookUrl?: string;
  qrCodeUrl?: string;
  deployedAt: string;
}

export interface Bot {
  id: string;
  projectId: string;
  organizationId: string;
  name: string;
  description: string;
  avatarUrl?: string;
  status: BotLifecycleStatus;
  currentVersionId?: string;
  createdAt: string;
  branding?: BrandingConfig;
  brandingPolicy?: BotBrandingPolicy;
}

export type FactoryAgentRole =
  | 'Orchestrator'
  | 'IngestionAnalyst'
  | 'BotArchitect'
  | 'QASecurity'
  | 'DevOpsConfigurator';

export interface FactoryAgentExecution {
  id: string;
  projectId: string;
  agentRole: FactoryAgentRole;
  status: 'pending' | 'running' | 'completed' | 'failed';
  log: string[];
  outputArtifacts: string[];
  startedAt: string;
  finishedAt?: string;
  aiModelUsed: string;
}

export interface QASecurityReport {
  id: string;
  projectId: string;
  botVersionId: string;
  deterministicChecks: {
    lintPassed: boolean;
    loopDetected: boolean;
    schemaValid: boolean;
    coveragePercent: number;
  };
  aiSecurityChecks: {
    jailbreakResistanceScore: number; // 0-100
    promptInjectionPassed: boolean;
    responseQualityScore: number; // 0-100
    semanticSafety: boolean;
  };
  recommendations: string[];
  passed: boolean;
  evaluatedAt: string;
}

export interface Approval {
  id: string;
  projectId: string;
  botId: string;
  versionId: string;
  type: 'CLIENT_CONFORMITY' | 'ADMIN_GOVERNANCE';
  status: 'pending' | 'approved' | 'rejected';
  comments?: string;
  decidedBy?: string;
  decidedAt?: string;
}

export interface Conversation {
  id: string;
  botId: string;
  organizationId: string;
  channel: string;
  contactName: string;
  contactPhone: string;
  status: 'active' | 'closed' | 'human_handoff';
  lastMessageAt: string;
  unreadCount: number;
}

export interface Message {
  id: string;
  conversationId: string;
  sender: 'user' | 'bot' | 'agent';
  text: string;
  timestamp: string;
  metadata?: {
    intentDetected?: string;
    matchedRuleId?: string;
    tokensUsed?: number;
    confidence?: number;
    aiModel?: string;
  };
}

export interface PlatformEvent {
  id: string;
  organizationId?: string;
  projectId?: string;
  botId?: string;
  category: 'factory' | 'runtime' | 'security' | 'billing';
  type: string;
  timestamp: string;
  details: Record<string, any>;
}

export interface Usage {
  organizationId: string;
  messagesToday: number;
  conversationsMonth: number;
  tokensMonth: number;
  storageMb: number;
}

export interface Quota {
  organizationId: string;
  maxMessagesPerDay: number;
  maxConversationsPerMonth: number;
  maxTokensPerMonth: number;
  maxBots: number;
}

export interface AuditLog {
  id: string;
  actorEmail: string;
  action: string;
  organizationId: string;
  target: string;
  timestamp: string;
  ipAddress?: string;
}

/**
 * ------------------------------------------------------------------
 * CONTEXTUAL GENERATION DOMAIN TYPES
 * ------------------------------------------------------------------
 */

export interface OrganizationContext {
  id: string;
  organizationId: string;
  name: string;
  description: string;
  activity: string;
  industry: string;
  scope: string;
  services: string[];
  targetAudience: string;
  geographicalScope: string;
  communicationStyle: string;
  constraints: string[];
  relevantPolicies: string[];
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface ProjectObjective {
  id: string;
  projectId: string;
  organizationId: string;
  objective: string;
  problemStatement: string;
  expectedOutcomes: string[];
  targetAudience: string;
  scope: string;
  outOfScope: string[];
  successCriteria: string[];
  constraints: string[];
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface BotObjective {
  id: string;
  botId: string;
  projectId: string;
  organizationId: string;
  purpose: string;
  primaryUsers: string;
  supportedUseCases: string[];
  expectedActions: string[];
  allowedKnowledge: string[];
  prohibitedActions: string[];
  tone: string;
  handoffRules: string[];
  successCriteria: string[];
  constraints: string[];
  status: 'DRAFT' | 'ACTIVE' | 'ARCHIVED';
  createdAt: string;
  updatedAt: string;
}

export interface GenerationPolicy {
  preferredLanguage?: string;
  tone?: string;
  maximumAutonomy?: string;
  allowedTools?: string[];
  restrictedActions?: string[];
  requiredHandoffCases?: string[];
}

export interface GenerationContext {
  organizationContext: OrganizationContext;
  projectContext: ProjectObjective;
  botContext: BotObjective;
  knowledgeRefs: string[];
  contentAssetRefs: string[];
  constraints: string[];
  generationPolicy?: GenerationPolicy;
  timestamp: string;
}

export interface FlowItemAction {
  id: string;
  label: string;
  actionType: 'URL' | 'PAYLOAD' | 'HANDOFF' | 'TRIGGER_FLOW' | 'EXTERNAL_WRITE';
  value: string;
  isSensitive?: boolean;
}

export interface FlowItemContent {
  id: string;
  type: 'text' | 'image' | 'document' | 'link';
  value: string;
  mimeType?: string;
  label?: string;
}

export interface FlowItemPresentation {
  cardType?: 'standard' | 'button_grid' | 'carousel' | 'media';
  accentColor?: string;
  showThumbnail?: boolean;
}

export type InputType =
  | 'TEXT'
  | 'INTEGER'
  | 'DECIMAL'
  | 'DATE'
  | 'DATETIME'
  | 'EMAIL'
  | 'PHONE'
  | 'BOOLEAN'
  | 'ENUM'
  | 'IDENTIFIER'
  | 'CUSTOM_PATTERN';

export type InputParsingMode = 'STRICT' | 'NORMALIZE';

export type InputNormalizationRule =
  | 'TRIM'
  | 'LOWERCASE'
  | 'UPPERCASE'
  | 'DECIMAL_SEPARATOR'
  | 'DATE_TO_ISO'
  | 'PHONE_NORMALIZATION'
  | 'REMOVE_SPACES'
  | 'REMOVE_NON_DIGITS';

export interface EnumAllowedValue {
  canonicalValue: string;
  displayLabel?: string;
  aliases?: string[];
}

export interface InputValidationRules {
  min?: number;
  max?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  allowedValues?: (string | EnumAllowedValue)[];
  minDate?: string;
  maxDate?: string;
  notFuture?: boolean;
  notPast?: boolean;
}

export interface InputErrorMessages {
  requiredValueMissing?: string;
  invalidFormat?: string;
  invalidType?: string;
  outOfRange?: string;
  invalidDate?: string;
  valueNotAllowed?: string;
  patternMismatch?: string;
  ambiguousInput?: string;
}

export interface InputRetryPolicy {
  maxAttempts: number;
  onInvalid?: 'RETRY';
  onExhausted?: 'STOP' | 'NEXT' | 'FALLBACK' | 'HUMAN_HANDOFF';
}

export interface InputInstruction {
  id?: string;
  inputType: InputType;
  required: boolean;
  mask?: string;
  format?: string;
  parsingMode?: InputParsingMode;
  validation?: InputValidationRules;
  normalizationRules?: InputNormalizationRule[];
  errorMessages?: InputErrorMessages;
  retryPolicy?: InputRetryPolicy;
}

export interface InputValidationResult {
  valid: boolean;
  rawValue: string;
  normalizedValue?: any;
  errorCode?:
    | 'REQUIRED_VALUE_MISSING'
    | 'INVALID_FORMAT'
    | 'INVALID_TYPE'
    | 'OUT_OF_RANGE'
    | 'INVALID_DATE'
    | 'VALUE_NOT_ALLOWED'
    | 'PATTERN_MISMATCH'
    | 'AMBIGUOUS_INPUT';
  errorMessage?: string;
  attemptNumber?: number;
  exhausted?: boolean;
}

export interface FlowItem {
  id: string;
  flowId: string;
  stepNumber: number;
  message: string;
  inputInstruction?: InputInstruction;
  content: FlowItemContent[];
  actions: FlowItemAction[];
  presentation: FlowItemPresentation;
}

export interface DraftFlow {
  id: string;
  botDraftId: string;
  name: string;
  triggerIntent: string;
  items: FlowItem[];
}

export type BotDraftStatus =
  | 'DRAFT'
  | 'GENERATED'
  | 'EDITING'
  | 'READY_FOR_PREVIEW'
  | 'READY_FOR_SIMULATION'
  | 'IN_QA'
  | 'READY_FOR_CLIENT_REVIEW'
  | 'NEEDS_CHANGES'
  | 'CLIENT_ACCEPTED'
  | 'READY_FOR_ADMIN_APPROVAL'
  | 'APPROVED'
  | 'ARCHIVED';

export interface BotDraftPrompts {
  systemPrompt: string;
  fallbackPrompt: string;
}

export interface BotDraft {
  id: string;
  organizationId: string;
  projectId: string;
  botId: string;
  generationContextSnapshot: GenerationContext;
  status: BotDraftStatus;
  generatedBy: string;
  createdAt: string;
  updatedAt: string;
  flows: DraftFlow[];
  prompts: BotDraftPrompts;
  actions: FlowItemAction[];
  resources: string[];
}

export interface SimulationStep {
  stepNumber: number;
  flowId?: string;
  flowItemId?: string;
  userInput: string;
  botOutput: string;
  inputValidation?: InputValidationResult;
  branchTaken?: string;
  actionsTriggered: string[];
  warnings: string[];
  errors: string[];
}

export interface SimulationReport {
  id: string;
  simulationRunId: string;
  flowsVisited: string[];
  itemsVisited: string[];
  branchesTaken: string[];
  actionsTriggered: string[];
  missingResources: string[];
  deadEnds: string[];
  warnings: string[];
  errors: string[];
  generatedAt: string;
}

export interface SimulationRun {
  id: string;
  organizationId: string;
  projectId: string;
  botId: string;
  botDraftId?: string;
  botVersionId?: string;
  startedAt: string;
  completedAt?: string;
  status: 'running' | 'completed' | 'failed';
  steps: SimulationStep[];
  report?: SimulationReport;
}

export interface BotSpecification {
  organization: Organization;
  organizationContext?: OrganizationContext;
  project: AutomationProject;
  projectObjective?: ProjectObjective;
  bot: Bot;
  botObjective?: BotObjective;
  draftOrVersion: {
    type: 'DRAFT' | 'VERSION';
    id: string;
    generationDate: string;
    status: string;
    snapshotTimestamp?: string;
  };
  flows: DraftFlow[];
  prompts: BotDraftPrompts;
  actions: FlowItemAction[];
  qaStatus?: string;
  clientReviewStatus?: string;
  approvalStatus?: string;
}

