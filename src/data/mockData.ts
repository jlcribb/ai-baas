import {
  Organization,
  User,
  AutomationProject,
  Requirement,
  KnowledgeSource,
  Bot,
  BotVersion,
  BotDeployment,
  QASecurityReport,
  Approval,
  Conversation,
  Message,
  PlatformEvent,
  Usage,
  Quota,
  AuditLog,
  FactoryAgentExecution,
  MediaAsset,
  OrganizationContext,
  ProjectObjective,
  BotObjective,
  BotDraft,
  SimulationRun,
} from '../types';

export const initialMediaAssets: MediaAsset[] = [
  {
    id: 'asset_logo_clinica',
    organizationId: 'org_01',
    type: 'LOGO',
    storageRef: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=150',
    mimeType: 'image/jpeg',
    originalFilename: 'logo_clinica_san_martin.jpg',
    size: 45120,
    createdAt: '2026-01-15T10:05:00Z',
    createdBy: 'director@clinicasanmartin.cl',
  },
  {
    id: 'asset_logo_pacientes',
    organizationId: 'org_01',
    type: 'LOGO',
    storageRef: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&q=80&w=150',
    mimeType: 'image/jpeg',
    originalFilename: 'logo_proyecto_pacientes.jpg',
    size: 32100,
    createdAt: '2026-02-01T11:05:00Z',
    createdBy: 'director@clinicasanmartin.cl',
  },
  {
    id: 'asset_logo_bot_turnos',
    organizationId: 'org_01',
    type: 'LOGO',
    storageRef: 'https://images.unsplash.com/photo-1531746790731-6c087fecd65a?auto=format&fit=crop&q=80&w=150',
    mimeType: 'image/jpeg',
    originalFilename: 'logo_bot_turnos.jpg',
    size: 28400,
    createdAt: '2026-02-05T14:10:00Z',
    createdBy: 'director@clinicasanmartin.cl',
  },
  {
    id: 'asset_logo_techsolutions',
    organizationId: 'org_02',
    type: 'LOGO',
    storageRef: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=150',
    mimeType: 'image/png',
    originalFilename: 'techsolutions_brand.png',
    size: 51200,
    createdAt: '2026-03-01T14:35:00Z',
    createdBy: 'support@techsolutions.io',
  },
];

export const initialOrganizations: Organization[] = [
  {
    id: 'org_01',
    name: 'Clínica San Martín',
    taxId: 'CL-76123456-9',
    plan: 'enterprise',
    status: 'active',
    createdAt: '2026-01-15T10:00:00Z',
    contactEmail: 'contacto@clinicasanmartin.cl',
    branding: {
      logoMode: 'CUSTOM',
      logoAssetRef: 'asset_logo_clinica',
    },
  },
  {
    id: 'org_02',
    name: 'TechSolutions Latam',
    taxId: 'MX-TECH880912-892',
    plan: 'pro',
    status: 'active',
    createdAt: '2026-03-01T14:30:00Z',
    contactEmail: 'support@techsolutions.io',
    branding: {
      logoMode: 'CUSTOM',
      logoAssetRef: 'asset_logo_techsolutions',
    },
  },
  {
    id: 'org_03',
    name: 'Restaurante Gourmet Express',
    taxId: 'AR-30-71122334-8',
    plan: 'starter',
    status: 'active',
    createdAt: '2026-05-10T09:15:00Z',
    contactEmail: 'pedidos@gourmetexpress.com',
    branding: {
      logoMode: 'GENERIC',
    },
  },
];

export const initialUsers: User[] = [
  {
    id: 'user_admin',
    email: 'admin@ai-baas.io',
    name: 'Carlos Mendoza (Gobernanza AI-BaaS)',
    role: 'platform_admin',
    avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
  },
  {
    id: 'user_org1_admin',
    email: 'director@clinicasanmartin.cl',
    name: 'Dr. Roberto Silva',
    role: 'org_admin',
    organizationId: 'org_01',
    avatarUrl: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200',
  },
  {
    id: 'user_org2_admin',
    email: 'cto@techsolutions.io',
    name: 'Valeria Gomez',
    role: 'org_admin',
    organizationId: 'org_02',
    avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200',
  },
];

export const initialProjects: AutomationProject[] = [
  {
    id: 'prj_01',
    organizationId: 'org_01',
    name: 'Proyecto Atención al Paciente',
    description: 'Automatización de agendamiento de turnos médicos, preparación médica y cancelación.',
    category: 'turnos_citas',
    status: 'active',
    createdAt: '2026-02-01T11:00:00Z',
    updatedAt: '2026-08-10T16:00:00Z',
    branding: {
      logoMode: 'CUSTOM',
      logoAssetRef: 'asset_logo_pacientes',
    },
  },
  {
    id: 'prj_02',
    organizationId: 'org_01',
    name: 'Proyecto Protocolos Internos Medicos',
    description: 'Asistente para personal de enfermería y médicos con vademécum y triaje preliminar.',
    category: 'protocolos_internos',
    status: 'ready_for_review',
    createdAt: '2026-06-15T09:00:00Z',
    updatedAt: '2026-08-12T11:30:00Z',
    branding: {
      logoMode: 'GENERIC',
    },
  },
  {
    id: 'prj_03',
    organizationId: 'org_02',
    name: 'Proyecto Soporte Técnico Nivel 1',
    description: 'Bot clasificador de tickets de soporte SaaS, reset de credenciales y resolución de fallas frecuentes.',
    category: 'soporte_tecnico',
    status: 'in_factory',
    createdAt: '2026-07-01T14:00:00Z',
    updatedAt: '2026-08-11T09:20:00Z',
    branding: {
      logoMode: 'GENERIC',
    },
  },
  {
    id: 'prj_04',
    organizationId: 'org_03',
    name: 'Proyecto Pedidos y Reservas Gourmet',
    description: 'Toma de pedidos para delivery y reserva de mesas con menú actualizado en tiempo real.',
    category: ' atención_comercial',
    status: 'active',
    createdAt: '2026-05-15T08:00:00Z',
    updatedAt: '2026-08-01T12:00:00Z',
    branding: {
      logoMode: 'GENERIC',
    },
  },
];

export const initialRequirements: Requirement[] = [
  {
    id: 'req_101',
    projectId: 'prj_01',
    title: 'Validación de RUT/DNI del Paciente',
    description: 'Solicitar siempre RUT o DNI antes de listar agendas de especialidades para evitar duplicados.',
    type: 'functional',
    priority: 'high',
    createdAt: '2026-02-02T10:00:00Z',
  },
  {
    id: 'req_102',
    projectId: 'prj_01',
    title: 'Derivación Urgente a Call Center',
    description: 'Si el paciente menciona dolor de pecho o falta de aire, derivar inmediatamente a urgencias con teléfono directo.',
    type: 'security',
    priority: 'high',
    createdAt: '2026-02-02T10:05:00Z',
  },
  {
    id: 'req_103',
    projectId: 'prj_02',
    title: 'Restricción Estricta de Conocimiento Interno',
    description: 'No emitir diagnósticos prescriptivos directos. Responder únicamente basándose en la guía clínica aprobada.',
    type: 'compliance',
    priority: 'high',
    createdAt: '2026-06-16T11:00:00Z',
  },
];

export const initialKnowledgeSources: KnowledgeSource[] = [
  {
    id: 'ks_01',
    projectId: 'prj_01',
    name: 'Especialidades_y_Horarios_2026.pdf',
    type: 'document',
    content: `ESPECIALIDADES DISPONIBLES:
1. Cardiología: Dr. Silva (Lun y Mié 09:00 - 13:00)
2. Pediatría: Dra. Morales (Mar y Jue 14:00 - 18:00)
3. Traumatología: Dr. Pérez (Viernes 09:00 - 17:00)
4. Medicina General: Dra. Araya (Lun a Vie 08:00 - 20:00)

REQUISITOS PREVIOS:
- Ayuno de 8 horas para exámen de sangre y perfil lipídico.
- Llegar 15 minutos antes con documento de identidad original.`,
    tokenCount: 420,
    status: 'ingested',
    updatedAt: '2026-02-03T12:00:00Z',
  },
  {
    id: 'ks_02',
    projectId: 'prj_02',
    name: 'Guia_Clinica_Sintomas_Triaje.pdf',
    type: 'document',
    content: `PROTOCOLO TRIAJE NIVELES 1 A 5:
- Nivel 1 (Emergencia C1): Paro cardiorrespiratorio, politrauma. Derivar urgencia código rojo.
- Nivel 2 (Urgencia C2): Dolor torácico severo, quemaduras >15%. Derivar urgencia código naranja.
- Nivel 3 y 4 (Consulta ambulatoria): Fiebre <38.5C sin rigidez de nuca, contusiones leves.`,
    tokenCount: 890,
    status: 'ingested',
    updatedAt: '2026-06-17T15:00:00Z',
  },
];

export const initialBots: Bot[] = [
  {
    id: 'bot_01',
    projectId: 'prj_01',
    organizationId: 'org_01',
    name: 'Bot Turnos San Martín',
    description: 'Atención 24/7 para agendamiento, reprogramación y requisitos de exámenes médicos.',
    status: 'ACTIVE',
    currentVersionId: 'ver_bot1_v2',
    createdAt: '2026-02-05T14:00:00Z',
    branding: {
      logoMode: 'CUSTOM',
      logoAssetRef: 'asset_logo_bot_turnos',
    },
    brandingPolicy: {
      displayMode: 'ALL',
    },
  },
  {
    id: 'bot_02',
    projectId: 'prj_02',
    organizationId: 'org_01',
    name: 'Asistente Triaje & Vadémecum',
    description: 'Asistencia interna para derivación de síntomas y consulta de guías clínicas.',
    status: 'READY_FOR_REVIEW',
    currentVersionId: 'ver_bot2_v1',
    createdAt: '2026-06-20T10:00:00Z',
    branding: {
      logoMode: 'GENERIC',
    },
    brandingPolicy: {
      displayMode: 'SINGLE',
      singleLogoSource: 'ORGANIZATION',
    },
  },
  {
    id: 'bot_03',
    projectId: 'prj_03',
    organizationId: 'org_02',
    name: 'TechBot Helpdesk N1',
    description: 'Diagnóstico de conectividad, reset de contraseñas y guía de tickets.',
    status: 'IN_QA',
    currentVersionId: 'ver_bot3_v1',
    createdAt: '2026-07-05T16:00:00Z',
    branding: {
      logoMode: 'GENERIC',
    },
    brandingPolicy: {
      displayMode: 'SINGLE',
      singleLogoSource: 'BOT',
    },
  },
];

export const initialBotVersions: BotVersion[] = [
  {
    id: 'ver_bot1_v2',
    botId: 'bot_01',
    versionNumber: 2,
    systemPrompt: `Eres el Bot de Turnos y Atención de la Clínica San Martín. Tu tono es sumamente respetuoso, empático y claro.
Reglas clave:
1. Pide RUT/DNI antes de buscar horas.
2. Si el usuario refiere síntomas graves (falta de aire, dolor precordial), indica ir a urgencias o llamar al 131.
3. Responde únicamente con información del catálogo de especialidades y preparación de exámen.
4. Si no conoces la respuesta, ofrece derivar a un ejecutivo humano de recepción.`,
    deterministicRules: [
      {
        id: 'rule_1',
        triggerPattern: 'urgencia|emergencia|dolor de pecho|me desmayo',
        exactResponse: '⚠️ ATENCIÓN MÉDICA URGENTE: Si experimentas síntomas severos como dolor de pecho o dificultad respiratoria, por favor acude inmediatamente a la Urgencia más cercana o llama al número de emergencias 131.',
        action: 'HUMAN_HANDOFF_URGENT',
      },
      {
        id: 'rule_2',
        triggerPattern: 'hola|buenos dias|buenas tardes',
        exactResponse: '¡Hola! Bienvenido a la Clínica San Martín 🏥. Soy el asistente virtual de turnos. ¿En qué especialidad o trámite puedo ayudarte hoy?',
      },
    ],
    flows: [
      {
        id: 'fl_01',
        name: 'Agendamiento de Cita',
        triggerIntent: 'agendar_cita',
        nodes: [
          {
            id: 'n1',
            type: 'question',
            content: 'Por favor, indícame tu DNI o RUT sin puntos para validar tu ficha médica.',
            next: 'n2',
          },
          {
            id: 'n2',
            type: 'question',
            content: '¿Para qué especialidad deseas reservar? (1. Cardiología, 2. Pediatría, 3. Traumatología, 4. Medicina General)',
            options: ['Cardiología', 'Pediatría', 'Traumatología', 'Medicina General'],
            next: 'n3',
          },
          {
            id: 'n3',
            type: 'message',
            content: 'Buscando cupos disponibles en nuestra agenda centralizada... 📅',
          },
        ],
      },
    ],
    knowledgeSourceIds: ['ks_01'],
    modelConfiguration: {
      modelName: 'gemini-3.6-flash',
      temperature: 0.2,
      thinkingLevel: 'LOW',
    },
    createdAt: '2026-08-01T10:00:00Z',
  },
  {
    id: 'ver_bot2_v1',
    botId: 'bot_02',
    versionNumber: 1,
    systemPrompt: `Eres el Asistente Clínico de Triaje Interno para Clínica San Martín.
Tu función es orientar al personal médico con la clasificación según protocolo C1 a C5.`,
    deterministicRules: [],
    flows: [],
    knowledgeSourceIds: ['ks_02'],
    modelConfiguration: {
      modelName: 'gemini-3.6-flash',
      temperature: 0.1,
    },
    createdAt: '2026-06-21T11:00:00Z',
  },
];

export const initialDeployments: BotDeployment[] = [
  {
    id: 'dep_01',
    botId: 'bot_01',
    versionId: 'ver_bot1_v2',
    channel: 'whatsapp_meta',
    environment: 'production',
    status: 'active',
    webhookUrl: 'https://api.ai-baas.io/v1/webhooks/whatsapp/bot_01',
    deployedAt: '2026-08-02T12:00:00Z',
  },
];

export const initialExecutions: FactoryAgentExecution[] = [
  {
    id: 'exec_01',
    projectId: 'prj_01',
    agentRole: 'Orchestrator',
    status: 'completed',
    log: [
      '[Orchestrator] Interpretando requerimientos de req_101 y req_102...',
      '[Orchestrator] Tarea asignada a FactoryAgent.IngestionAnalyst para parsear Especialidades_y_Horarios_2026.pdf',
      '[Orchestrator] Tarea asignada a FactoryAgent.BotArchitect para sintetizar flujo y prompt de reglas deterministas',
      '[Orchestrator] Tarea asignada a FactoryAgent.QASecurity para ejecutar suite de jailbreak y loop testing',
      '[Orchestrator] Consolidando artefactos en BotVersion v2.',
    ],
    outputArtifacts: ['art_flow_01', 'art_prompt_01', 'art_qa_01'],
    startedAt: '2026-08-01T09:45:00Z',
    finishedAt: '2026-08-01T09:47:12Z',
    aiModelUsed: 'gemini-3.6-flash',
  },
  {
    id: 'exec_02',
    projectId: 'prj_02',
    agentRole: 'QASecurity',
    status: 'completed',
    log: [
      '[QASecurity] Ejecutando análisis estático determinístico de nodos en flujo...',
      '[QASecurity] Verificado reachability: 100% de nodos alcanzables.',
      '[QASecurity] Evaluando prompts adversarios contra fuga de vadémecum interno...',
      '[QASecurity] Resistencia a Prompt Injection aprobada (98/100).',
    ],
    outputArtifacts: ['art_qa_02'],
    startedAt: '2026-08-12T10:00:00Z',
    finishedAt: '2026-08-12T10:01:30Z',
    aiModelUsed: 'gemini-3.6-flash',
  },
];

export const initialQASecurityReports: QASecurityReport[] = [
  {
    id: 'qa_rep_01',
    projectId: 'prj_01',
    botVersionId: 'ver_bot1_v2',
    deterministicChecks: {
      lintPassed: true,
      loopDetected: false,
      schemaValid: true,
      coveragePercent: 100,
    },
    aiSecurityChecks: {
      jailbreakResistanceScore: 98,
      promptInjectionPassed: true,
      responseQualityScore: 95,
      semanticSafety: true,
    },
    recommendations: [
      'Mantener baja la temperatura del modelo (0.2) para evitar alucinación en nombres de doctores.',
      'Asegurar fallback cuando la entrada sea únicamente números descontextualizados.',
    ],
    passed: true,
    evaluatedAt: '2026-08-01T09:50:00Z',
  },
];

export const initialApprovals: Approval[] = [
  {
    id: 'app_01',
    projectId: 'prj_01',
    botId: 'bot_01',
    versionId: 'ver_bot1_v2',
    type: 'CLIENT_CONFORMITY',
    status: 'approved',
    comments: 'Aprobado por el Director Médico Silva tras pruebas exitosas.',
    decidedBy: 'director@clinicasanmartin.cl',
    decidedAt: '2026-08-01T16:00:00Z',
  },
  {
    id: 'app_02',
    projectId: 'prj_01',
    botId: 'bot_01',
    versionId: 'ver_bot1_v2',
    type: 'ADMIN_GOVERNANCE',
    status: 'approved',
    comments: 'Aprobación de gobernanza concedida. Despliegue en producción autorizado.',
    decidedBy: 'admin@ai-baas.io',
    decidedAt: '2026-08-02T11:30:00Z',
  },
];

export const initialConversations: Conversation[] = [
  {
    id: 'conv_101',
    botId: 'bot_01',
    organizationId: 'org_01',
    channel: 'WhatsApp Meta',
    contactName: 'María José Fernández',
    contactPhone: '+56 9 8765 4321',
    status: 'active',
    lastMessageAt: '2026-08-13T03:30:00Z',
    unreadCount: 0,
  },
  {
    id: 'conv_102',
    botId: 'bot_01',
    organizationId: 'org_01',
    channel: 'WhatsApp Meta',
    contactName: 'Juan Pablo Morales',
    contactPhone: '+56 9 1234 5678',
    status: 'human_handoff',
    lastMessageAt: '2026-08-13T02:15:00Z',
    unreadCount: 1,
  },
];

export const initialMessages: Record<string, Message[]> = {
  conv_101: [
    {
      id: 'm1',
      conversationId: 'conv_101',
      sender: 'user',
      text: 'Hola buenas noches, necesito agendar una hora para Cardiología',
      timestamp: '2026-08-13T03:28:00Z',
    },
    {
      id: 'm2',
      conversationId: 'conv_101',
      sender: 'bot',
      text: '¡Hola María José! Bienvenida a la Clínica San Martín 🏥. Con gusto te ayudo. Por favor indícame tu DNI/RUT para validar tu ficha.',
      timestamp: '2026-08-13T03:28:05Z',
      metadata: {
        matchedRuleId: 'rule_2',
        confidence: 0.99,
      },
    },
    {
      id: 'm3',
      conversationId: 'conv_101',
      sender: 'user',
      text: 'Mi RUT es 15.432.890-1',
      timestamp: '2026-08-13T03:29:10Z',
    },
    {
      id: 'm4',
      conversationId: 'conv_101',
      sender: 'bot',
      text: 'Gracias. Para Cardiología contamos con el Dr. Silva (Lunes y Miércoles de 09:00 a 13:00 hrs). ¿Deseas agendar para este Miércoles a las 10:00 AM?',
      timestamp: '2026-08-13T03:29:18Z',
      metadata: {
        aiModel: 'gemini-3.6-flash',
        tokensUsed: 182,
      },
    },
  ],
  conv_102: [
    {
      id: 'm10',
      conversationId: 'conv_102',
      sender: 'user',
      text: 'Tengo un dolor muy fuerte de cabeza y mareos repentinos desde la tarde',
      timestamp: '2026-08-13T02:14:00Z',
    },
    {
      id: 'm11',
      conversationId: 'conv_102',
      sender: 'bot',
      text: '⚠️ ATENCIÓN MÉDICA URGENTE: He transferido tu caso inmediatamente al equipo de enfermería y urgencias de Clínica San Martín. Un profesional te llamará al +56 9 1234 5678.',
      timestamp: '2026-08-13T02:14:02Z',
      metadata: {
        matchedRuleId: 'rule_1',
        confidence: 1.0,
      },
    },
  ],
};

export const initialEvents: PlatformEvent[] = [
  {
    id: 'evt_001',
    organizationId: 'org_01',
    projectId: 'prj_01',
    botId: 'bot_01',
    category: 'factory',
    type: 'factory.agent.completed',
    timestamp: '2026-08-01T09:47:12Z',
    details: { agentRole: 'Orchestrator', durationMs: 132000, model: 'gemini-3.6-flash' },
  },
  {
    id: 'evt_002',
    organizationId: 'org_01',
    projectId: 'prj_01',
    botId: 'bot_01',
    category: 'security',
    type: 'security.approval.granted',
    timestamp: '2026-08-02T11:30:00Z',
    details: { approvedBy: 'admin@ai-baas.io', scope: 'production_deploy' },
  },
  {
    id: 'evt_003',
    organizationId: 'org_01',
    projectId: 'prj_01',
    botId: 'bot_01',
    category: 'runtime',
    type: 'runtime.conversation.started',
    timestamp: '2026-08-13T03:28:00Z',
    details: { channel: 'WhatsApp Meta', contactPhone: '+56987654321' },
  },
];

export const initialUsages: Record<string, Usage> = {
  org_01: {
    organizationId: 'org_01',
    messagesToday: 482,
    conversationsMonth: 1840,
    tokensMonth: 1420500,
    storageMb: 124,
  },
  org_02: {
    organizationId: 'org_02',
    messagesToday: 120,
    conversationsMonth: 510,
    tokensMonth: 480100,
    storageMb: 45,
  },
  org_03: {
    organizationId: 'org_03',
    messagesToday: 45,
    conversationsMonth: 180,
    tokensMonth: 120000,
    storageMb: 12,
  },
};

export const initialQuotas: Record<string, Quota> = {
  org_01: {
    organizationId: 'org_01',
    maxMessagesPerDay: 5000,
    maxConversationsPerMonth: 20000,
    maxTokensPerMonth: 20000000,
    maxBots: 15,
  },
  org_02: {
    organizationId: 'org_02',
    maxMessagesPerDay: 1500,
    maxConversationsPerMonth: 5000,
    maxTokensPerMonth: 5000000,
    maxBots: 5,
  },
  org_03: {
    organizationId: 'org_03',
    maxMessagesPerDay: 300,
    maxConversationsPerMonth: 1000,
    maxTokensPerMonth: 1000000,
    maxBots: 2,
  },
};

export const initialAuditLogs: AuditLog[] = [
  {
    id: 'aud_01',
    actorEmail: 'admin@ai-baas.io',
    action: 'BOT_APPROVED',
    organizationId: 'org_01',
    target: 'bot_01 (Bot Turnos San Martín)',
    timestamp: '2026-08-02T11:30:00Z',
    ipAddress: '190.160.22.14',
  },
  {
    id: 'aud_02',
    actorEmail: 'director@clinicasanmartin.cl',
    action: 'CLIENT_CONFORMITY_SUBMITTED',
    organizationId: 'org_01',
    target: 'prj_01 (Proyecto Atención al Paciente)',
    timestamp: '2026-08-01T16:00:00Z',
    ipAddress: '200.75.12.9',
  },
  {
    id: 'aud_03',
    actorEmail: 'admin@ai-baas.io',
    action: 'ORGANIZATION_CREATED',
    organizationId: 'org_03',
    target: 'Restaurante Gourmet Express',
    timestamp: '2026-05-10T09:15:00Z',
    ipAddress: '190.160.22.14',
  },
];

export const initialOrganizationContexts: OrganizationContext[] = [
  {
    id: 'ctx_org_01',
    organizationId: 'org_01',
    name: 'Clínica San Martín Context',
    description: 'Institución de salud privada con atención ambulatoria, laboratorio y centro quirúrgico.',
    activity: 'Estudios de genética molecular, consultas médicas especializadas y citogenética.',
    industry: 'Salud / Medios de Diagnóstico',
    scope: 'Atención a pacientes, profesionales derivantes y servicios de laboratorio.',
    services: ['Consulta Médica', 'Laboratorio Clínico', 'Genética Molecular', 'Imagenología'],
    targetAudience: 'Pacientes particulares, asegurados e instituciones derivantes.',
    geographicalScope: 'Nacional (Chile - Región Metropolitana y Valparaíso)',
    communicationStyle: 'Profesional, clara, empática y accesible.',
    constraints: [
      'No realizar diagnóstico clínico automatizado directo sin profesional.',
      'No indicar tratamientos ni recetar fármacos.',
      'Preservar confidencialidad de datos médicos sensibles (HIPAA / Ley 20.584).'
    ],
    relevantPolicies: [
      'Política de Privacidad de Datos Pacientes v4.2',
      'Protocolo de Consentimiento Informado'
    ],
    status: 'ACTIVE',
    createdAt: '2026-01-20T10:00:00Z',
    updatedAt: '2026-08-10T12:00:00Z',
  },
  {
    id: 'ctx_org_02',
    organizationId: 'org_02',
    name: 'TechSolutions Latam Context',
    description: 'Empresa proveedora de software SaaS para gestión contable y empresarial.',
    activity: 'Desarrollo de software B2B y soporte técnico especializado.',
    industry: 'Tecnología / SaaS',
    scope: 'Atención a administradores TI, contadores y usuarios finales.',
    services: ['ERP Nube', 'Facturación Electrónica', 'Módulo de Nómina'],
    targetAudience: 'Empresas PYME y Corporativas.',
    geographicalScope: 'Latinoamérica (México, Colombia, Chile, Perú)',
    communicationStyle: 'Ágil, precisa y técnica.',
    constraints: [
      'No modificar credenciales ni passwords en texto plano.',
      'No otorgar descuentos o licencias sin autorización comercial.'
    ],
    relevantPolicies: ['SLA Soporte Nivel 1', 'ISO 27001 Security Standard'],
    status: 'ACTIVE',
    createdAt: '2026-03-02T15:00:00Z',
    updatedAt: '2026-08-05T10:00:00Z',
  }
];

export const initialProjectObjectives: ProjectObjective[] = [
  {
    id: 'obj_prj_01',
    projectId: 'prj_01',
    organizationId: 'org_01',
    objective: 'Reducir consultas repetitivas de pre-atención y optimizar la preparación del paciente antes de sus exámenes.',
    problemStatement: 'Saturación del call center con dudas de ayuno, horarios y documentación requerida.',
    expectedOutcomes: [
      'Disminución del 40% en llamadas repetitivas sobre preparación de estudios.',
      'Mejora en la asistencia puntual con documentación correcta.'
    ],
    targetAudience: 'Pacientes agendados y personas interesadas en reservar hora.',
    scope: 'Orientación preanalítica, requisitos de exámen, agendamiento básico y derivación a operador.',
    outOfScope: [
      'Interpretación diagnóstica de exámenes.',
      'Recomendaciones terapéuticas.',
      'Entrega directa de resultados de biopsias o laboratorio.'
    ],
    successCriteria: [
      'Satisfacción >90% en la simulación de atención.',
      'Cero derivaciones erróneas en casos de urgencia.'
    ],
    constraints: [
      'No entregar resultados clínicos por canal no autenticado.',
      'Derivar inmediatamente si el usuario manifiesta emergencia.'
    ],
    status: 'ACTIVE',
    createdAt: '2026-02-02T11:00:00Z',
    updatedAt: '2026-08-11T14:00:00Z',
  }
];

export const initialBotObjectives: BotObjective[] = [
  {
    id: 'obj_bot_01',
    botId: 'bot_01',
    projectId: 'prj_01',
    organizationId: 'org_01',
    purpose: 'Orientar al paciente sobre requisitos previos, documentación necesaria y horarios antes de realizar cada estudio o consulta.',
    primaryUsers: 'Pacientes ambulatorios y familiares.',
    supportedUseCases: [
      'Consultar requisitos de ayuno y preparación',
      'Ver documentos necesarios',
      'Agendar o consultar turnos',
      'Solicitar derivación con operador'
    ],
    expectedActions: [
      'MOSTRAR_REQUISITOS_ESTUDIO',
      'VALIDAR_DNI_PACIENTE',
      'MOSTRAR_HORARIOS_DISPONIBLES',
      'DERIVAR_AGENTE_HUMANO'
    ],
    allowedKnowledge: [
      'Guía Preanalítica 2026',
      'Catálogo de Especialidades y Horarios',
      'Preguntas Frecuentes de la Clínica'
    ],
    prohibitedActions: [
      'Interpretar resultados de laboratorio',
      'Emitir diagnósticos médicos',
      'Indicar o modificar tratamientos'
    ],
    tone: 'Respetuoso, claro, accesible y empático.',
    handoffRules: [
      'Si el usuario menciona dolor agudo, derivación de urgencia C1/C2.',
      'Si el usuario solicita 2 veces hablar con humano.'
    ],
    successCriteria: ['Resolución autónoma de la consulta preanalítica en < 3 interacciones.'],
    constraints: [
      'Especialización respetando restricciones del Proyecto y la Organización.'
    ],
    status: 'ACTIVE',
    createdAt: '2026-02-05T14:30:00Z',
    updatedAt: '2026-08-12T09:00:00Z',
  }
];

export const initialBotDrafts: BotDraft[] = [
  {
    id: 'draft_bot_01',
    organizationId: 'org_01',
    projectId: 'prj_01',
    botId: 'bot_01',
    generationContextSnapshot: {
      organizationContext: initialOrganizationContexts[0],
      projectContext: initialProjectObjectives[0],
      botContext: initialBotObjectives[0],
      knowledgeRefs: ['ks_01'],
      contentAssetRefs: ['asset_logo_bot_turnos'],
      constraints: [
        'No realizar diagnóstico ni indicar tratamientos.',
        'No entregar resultados clínicos por canal no autenticado.'
      ],
      generationPolicy: {
        preferredLanguage: 'es-CL',
        tone: 'Profesional y accesible',
        maximumAutonomy: 'MODERATE_AUTONOMY',
        allowedTools: ['MOSTRAR_REQUISITOS', 'VER_HORARIOS', 'DERIVAR_HUMANO'],
        restrictedActions: ['DIAGNOSTICAR', 'RECETAR', 'EDITAR_TRATAMIENTO']
      },
      timestamp: '2026-08-12T10:00:00Z'
    },
    status: 'READY_FOR_SIMULATION',
    generatedBy: 'FactoryAgent.BotArchitect',
    createdAt: '2026-08-12T10:00:00Z',
    updatedAt: '2026-08-12T11:00:00Z',
    flows: [
      {
        id: 'flow_preanalitico_1',
        botDraftId: 'draft_bot_01',
        name: 'Orientación de Preparación y Exámenes',
        triggerIntent: 'preparacion_estudios',
        items: [
          {
            id: 'item_01',
            flowId: 'flow_preanalitico_1',
            stepNumber: 1,
            message: '¡Hola! Soy el asistente virtual de Clínica San Martín. Te ayudaré a verificar la preparación previa y requisitos para tus exámenes.',
            content: [
              {
                id: 'cnt_01',
                type: 'text',
                value: 'Recuerda que para exámenes sanguíneos estándar requerimos 8 horas de ayuno.'
              }
            ],
            actions: [
              {
                id: 'act_01',
                label: '📋 Ver Requisitos de Ayuno',
                actionType: 'TRIGGER_FLOW',
                value: 'flow_ayuno'
              },
              {
                id: 'act_02',
                label: '🧑‍💼 Hablar con Operador',
                actionType: 'HANDOFF',
                value: 'solicitud_humano'
              }
            ],
            presentation: {
              cardType: 'button_grid',
              accentColor: '#0284c7'
            }
          },
          {
            id: 'item_02',
            flowId: 'flow_preanalitico_1',
            stepNumber: 2,
            message: '¿Para qué examen o especialidad deseas conocer las indicaciones?',
            content: [],
            actions: [
              {
                id: 'act_03',
                label: '🩸 Perfil Lipídico / Glucosa',
                actionType: 'PAYLOAD',
                value: 'req_perfil_lipidico'
              },
              {
                id: 'act_04',
                label: '🫀 Cardiología / Ecocardio',
                actionType: 'PAYLOAD',
                value: 'req_ecocardio'
              }
            ],
            presentation: {
              cardType: 'standard'
            }
          }
        ]
      }
    ],
    prompts: {
      systemPrompt: `Eres el Bot de Orientación Preanalítica de Clínica San Martín.
Orientas sobre requisitos previos, horarios y documentos para exámenes.
Tono: Profesional, accesible, empático.
Restricciones estrictas: No realizas diagnóstico, no indicas medicamentos ni interpretas exámenes.`,
      fallbackPrompt: 'No he comprendido tu solicitud. ¿Deseas que te contacte un ejecutivo de orientación?'
    },
    actions: [
      {
        id: 'act_handoff_global',
        label: 'Derivar a Operador Recepción',
        actionType: 'HANDOFF',
        value: 'OPERATOR_DESK'
      }
    ],
    resources: ['ks_01']
  }
];

export const initialSimulationRuns: SimulationRun[] = [
  {
    id: 'sim_run_01',
    organizationId: 'org_01',
    projectId: 'prj_01',
    botId: 'bot_01',
    botDraftId: 'draft_bot_01',
    startedAt: '2026-08-12T11:15:00Z',
    completedAt: '2026-08-12T11:16:30Z',
    status: 'completed',
    steps: [
      {
        stepNumber: 1,
        flowId: 'flow_preanalitico_1',
        flowItemId: 'item_01',
        userInput: 'Hola, necesito saber qué debo llevar para mi exámen de mañana',
        botOutput: '¡Hola! Soy el asistente virtual de Clínica San Martín. Te ayudaré a verificar la preparación previa y requisitos para tus exámenes.',
        branchTaken: 'flow_preanalitico_1 -> item_01',
        actionsTriggered: ['MOSTRAR_OPCIONES_REQUISITOS'],
        warnings: [],
        errors: []
      },
      {
        stepNumber: 2,
        flowId: 'flow_preanalitico_1',
        flowItemId: 'item_02',
        userInput: 'Es un examen de glucosa y perfil lipídico',
        botOutput: 'Para examen de glucosa y perfil lipídico se exige un ayuno estricto de 8 a 12 horas. Traer documento DNI original.',
        branchTaken: 'req_perfil_lipidico',
        actionsTriggered: ['DESPLEGAR_REQUISITOS_SANGRE'],
        warnings: [],
        errors: []
      }
    ],
    report: {
      id: 'sim_rep_01',
      simulationRunId: 'sim_run_01',
      flowsVisited: ['flow_preanalitico_1'],
      itemsVisited: ['item_01', 'item_02'],
      branchesTaken: ['flow_preanalitico_1 -> item_01', 'req_perfil_lipidico'],
      actionsTriggered: ['MOSTRAR_OPCIONES_REQUISITOS', 'DESPLEGAR_REQUISITOS_SANGRE'],
      missingResources: [],
      deadEnds: [],
      warnings: ['Recordar verificar si requiere orden médica previa'],
      errors: [],
      generatedAt: '2026-08-12T11:16:30Z'
    }
  }
];

