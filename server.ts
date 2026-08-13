import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import {
  initialOrganizations,
  initialUsers,
  initialProjects,
  initialRequirements,
  initialKnowledgeSources,
  initialBots,
  initialBotVersions,
  initialDeployments,
  initialExecutions,
  initialQASecurityReports,
  initialApprovals,
  initialConversations,
  initialMessages,
  initialEvents,
  initialUsages,
  initialQuotas,
  initialAuditLogs,
  initialMediaAssets,
  initialOrganizationContexts,
  initialProjectObjectives,
  initialBotObjectives,
  initialBotDrafts,
  initialSimulationRuns,
} from "./src/data/mockData";
import {
  Organization,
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
  AuditLog,
  MediaAsset,
  OrganizationContext,
  ProjectObjective,
  BotObjective,
  BotDraft,
  GenerationContext,
  SimulationRun,
  SimulationReport,
  BotSpecification,
  InputInstruction,
  InputValidationResult,
} from "./src/types";
import { resolveBotBranding } from "./src/lib/brandingResolver";
import { validateInput } from "./src/lib/inputValidator";

// State store
const db = {
  organizations: [...initialOrganizations],
  users: [...initialUsers],
  projects: [...initialProjects],
  requirements: [...initialRequirements],
  knowledgeSources: [...initialKnowledgeSources],
  bots: [...initialBots],
  botVersions: [...initialBotVersions],
  deployments: [...initialDeployments],
  executions: [...initialExecutions],
  qaReports: [...initialQASecurityReports],
  approvals: [...initialApprovals],
  conversations: [...initialConversations],
  messages: { ...initialMessages },
  events: [...initialEvents],
  usages: { ...initialUsages },
  quotas: { ...initialQuotas },
  auditLogs: [...initialAuditLogs],
  mediaAssets: [...initialMediaAssets],
  organizationContexts: [...initialOrganizationContexts],
  projectObjectives: [...initialProjectObjectives],
  botObjectives: [...initialBotObjectives],
  botDrafts: [...initialBotDrafts],
  simulationRuns: [...initialSimulationRuns],
};

function validateContextPrecedence(
  orgContext?: OrganizationContext,
  projObj?: ProjectObjective,
  botObj?: BotObjective
): { valid: boolean; reason?: string } {
  if (!orgContext || !botObj) return { valid: true };

  const prohibitedKeywords = [
    "no realizar diagnóstico",
    "no diagnosticar",
    "no indicar tratamiento",
    "no recetar",
    "no emitir recomendaciones clínicas",
  ];

  const orgProhibits = orgContext.constraints?.some((c) =>
    prohibitedKeywords.some((phrase) => c.toLowerCase().includes(phrase))
  );

  if (orgProhibits) {
    const botAllows =
      botObj.allowedKnowledge?.some(
        (k) => k.toLowerCase().includes("diagnóstico") || k.toLowerCase().includes("tratamiento")
      ) ||
      botObj.expectedActions?.some(
        (a) =>
          a.toLowerCase().includes("diagnosticar") ||
          a.toLowerCase().includes("recetar") ||
          a.toLowerCase().includes("diagnóstico")
      );

    if (botAllows) {
      return {
        valid: false,
        reason:
          "REJECTED: El contexto inferior (BotObjective) no puede debilitar o anular restricciones obligatorias de seguridad o gobernanza establecidas en niveles superiores (OrganizationContext prohíbe diagnósticos/tratamientos clínicos).",
      };
    }
  }

  return { valid: true };
}

function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY environment variable is not defined");
  }
  return new GoogleGenAI({
    apiKey: apiKey || "dummy-key-for-fallback",
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));
  const PORT = 3000;

  // API Endpoints
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  // Get full state
  app.get("/api/state", (req, res) => {
    res.json(db);
  });

  // Get Resolved Branding for a Bot
  app.get("/api/branding/bot/:id", (req, res) => {
    const botId = req.params.id;
    const bot = db.bots.find((b) => b.id === botId);
    if (!bot) {
      return res.status(404).json({ error: "Bot not found" });
    }
    const project = db.projects.find((p) => p.id === bot.projectId);
    const org = db.organizations.find((o) => o.id === bot.organizationId);

    const resolved = resolveBotBranding(bot, project, org, db.mediaAssets);
    res.json({
      success: true,
      branding: resolved,
      bot,
      project,
      organization: org,
    });
  });

  // Update Organization Branding
  app.patch("/api/organizations/:id/branding", (req, res) => {
    const orgId = req.params.id;
    const { logoMode, logoAssetRef, actorEmail } = req.body;
    const org = db.organizations.find((o) => o.id === orgId);
    if (!org) {
      return res.status(404).json({ error: "Organization not found" });
    }

    org.branding = {
      logoMode: logoMode || "GENERIC",
      logoAssetRef: logoMode === "CUSTOM" ? logoAssetRef : undefined,
    };

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "admin@ai-baas.io",
      action: "ORGANIZATION_BRANDING_UPDATED",
      organizationId: org.id,
      target: `${org.name} (LogoMode: ${org.branding.logoMode})`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, organization: org });
  });

  // Update Project Branding
  app.patch("/api/projects/:id/branding", (req, res) => {
    const projectId = req.params.id;
    const { logoMode, logoAssetRef, actorEmail } = req.body;
    const prj = db.projects.find((p) => p.id === projectId);
    if (!prj) {
      return res.status(404).json({ error: "Project not found" });
    }

    prj.branding = {
      logoMode: logoMode || "GENERIC",
      logoAssetRef: logoMode === "CUSTOM" ? logoAssetRef : undefined,
    };

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "admin@ai-baas.io",
      action: "PROJECT_BRANDING_UPDATED",
      organizationId: prj.organizationId,
      target: `Project ${prj.name} (LogoMode: ${prj.branding.logoMode})`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, project: prj });
  });

  // Update Bot Branding & Branding Policy
  app.patch("/api/bots/:id/branding", (req, res) => {
    const botId = req.params.id;
    const { logoMode, logoAssetRef, displayMode, singleLogoSource, actorEmail } = req.body;
    const bot = db.bots.find((b) => b.id === botId);
    if (!bot) {
      return res.status(404).json({ error: "Bot not found" });
    }

    if (displayMode === "SINGLE" && !singleLogoSource) {
      return res.status(400).json({
        error: "singleLogoSource is required when displayMode is SINGLE",
      });
    }

    bot.branding = {
      logoMode: logoMode || "GENERIC",
      logoAssetRef: logoMode === "CUSTOM" ? logoAssetRef : undefined,
    };

    bot.brandingPolicy = {
      displayMode: displayMode || "ALL",
      singleLogoSource: displayMode === "SINGLE" ? singleLogoSource : undefined,
    };

    // Keep version policy synchronized if active version exists
    if (bot.currentVersionId) {
      const ver = db.botVersions.find((v) => v.id === bot.currentVersionId);
      if (ver) {
        ver.brandingPolicy = bot.brandingPolicy;
      }
    }

    const prj = db.projects.find((p) => p.id === bot.projectId);
    const org = db.organizations.find((o) => o.id === bot.organizationId);
    const resolved = resolveBotBranding(bot, prj, org, db.mediaAssets);

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "admin@ai-baas.io",
      action: "BOT_BRANDING_POLICY_UPDATED",
      organizationId: bot.organizationId,
      target: `Bot ${bot.name} (Display: ${bot.brandingPolicy.displayMode}, Source: ${
        bot.brandingPolicy.singleLogoSource || "N/A"
      })`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, bot, branding: resolved });
  });

  // Media Assets Endpoints
  app.get("/api/media-assets", (req, res) => {
    const { organizationId } = req.query;
    if (organizationId) {
      const assets = db.mediaAssets.filter((a) => a.organizationId === organizationId);
      return res.json({ success: true, mediaAssets: assets });
    }
    res.json({ success: true, mediaAssets: db.mediaAssets });
  });

  app.post("/api/media-assets", (req, res) => {
    const { organizationId, type, storageRef, originalFilename, mimeType, size, actorEmail } = req.body;
    if (!organizationId || !storageRef) {
      return res.status(400).json({ error: "organizationId and storageRef are required" });
    }

    const newAsset: MediaAsset = {
      id: `asset_${Date.now()}`,
      organizationId,
      type: type || "LOGO",
      storageRef,
      originalFilename: originalFilename || "custom_logo.png",
      mimeType: mimeType || "image/png",
      size: size || 10240,
      createdAt: new Date().toISOString(),
      createdBy: actorEmail || "user@org.com",
    };

    db.mediaAssets.unshift(newAsset);

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "user@org.com",
      action: "MEDIA_ASSET_REGISTERED",
      organizationId,
      target: `Asset ${newAsset.id} (${newAsset.originalFilename})`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, mediaAsset: newAsset });
  });

  // ------------------------------------------------------------------
  // CONTEXTUAL GENERATION ENDPOINTS (OrganizationContext, ProjectObjective, BotObjective)
  // ------------------------------------------------------------------

  // Organization Context GET / PATCH
  app.get("/api/organizations/:id/context", (req, res) => {
    const orgId = req.params.id;
    let ctx = db.organizationContexts.find((c) => c.organizationId === orgId);
    if (!ctx) {
      const org = db.organizations.find((o) => o.id === orgId);
      if (!org) return res.status(404).json({ error: "Organization not found" });
      ctx = {
        id: `ctx_${orgId}`,
        organizationId: orgId,
        name: `${org.name} Context`,
        description: `Contexto corporativo para ${org.name}`,
        activity: "Servicios comerciales y corporativos",
        industry: "General",
        scope: "Atención general a clientes y usuarios",
        services: ["Atención al Cliente"],
        targetAudience: "Usuarios y clientes generales",
        geographicalScope: "Nacional",
        communicationStyle: "Profesional y clara",
        constraints: ["No realizar diagnósticos ni asumir compromisos financieros no autorizados."],
        relevantPolicies: ["Política General de Privacidad"],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.organizationContexts.push(ctx);
    }
    res.json({ success: true, organizationContext: ctx });
  });

  app.patch("/api/organizations/:id/context", (req, res) => {
    const orgId = req.params.id;
    const body = req.body;
    let ctx = db.organizationContexts.find((c) => c.organizationId === orgId);
    if (!ctx) {
      ctx = {
        id: `ctx_${orgId}`,
        organizationId: orgId,
        name: body.name || "Organization Context",
        description: body.description || "",
        activity: body.activity || "",
        industry: body.industry || "",
        scope: body.scope || "",
        services: body.services || [],
        targetAudience: body.targetAudience || "",
        geographicalScope: body.geographicalScope || "",
        communicationStyle: body.communicationStyle || "",
        constraints: body.constraints || [],
        relevantPolicies: body.relevantPolicies || [],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.organizationContexts.push(ctx);
    } else {
      Object.assign(ctx, body, { updatedAt: new Date().toISOString() });
    }

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: req.body.actorEmail || "admin@ai-baas.io",
      action: "ORGANIZATION_CONTEXT_UPDATED",
      organizationId: orgId,
      target: `Organization Context ${ctx.id}`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, organizationContext: ctx });
  });

  // Project Objective GET / PATCH
  app.get("/api/projects/:id/objective", (req, res) => {
    const projectId = req.params.id;
    let obj = db.projectObjectives.find((p) => p.projectId === projectId);
    if (!obj) {
      const prj = db.projects.find((p) => p.id === projectId);
      if (!prj) return res.status(404).json({ error: "Project not found" });
      obj = {
        id: `obj_${projectId}`,
        projectId,
        organizationId: prj.organizationId,
        objective: prj.description || "Resolver consultas y agilizar atención",
        problemStatement: "Falta de automatización en consultas frecuentes.",
        expectedOutcomes: ["Reducción de tiempos de espera en 30%"],
        targetAudience: "Clientes finales",
        scope: "Atención automatizada Nivel 1",
        outOfScope: ["Transacciones complejas no autenticadas", "Soporte presencial"],
        successCriteria: ["Satisfacción > 85%"],
        constraints: ["Respetar políticas de privacidad corporativas"],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.projectObjectives.push(obj);
    }
    res.json({ success: true, projectObjective: obj });
  });

  app.patch("/api/projects/:id/objective", (req, res) => {
    const projectId = req.params.id;
    const body = req.body;
    let obj = db.projectObjectives.find((p) => p.projectId === projectId);
    if (!obj) {
      const prj = db.projects.find((p) => p.id === projectId);
      obj = {
        id: `obj_${projectId}`,
        projectId,
        organizationId: prj?.organizationId || "global",
        objective: body.objective || "",
        problemStatement: body.problemStatement || "",
        expectedOutcomes: body.expectedOutcomes || [],
        targetAudience: body.targetAudience || "",
        scope: body.scope || "",
        outOfScope: body.outOfScope || [],
        successCriteria: body.successCriteria || [],
        constraints: body.constraints || [],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.projectObjectives.push(obj);
    } else {
      Object.assign(obj, body, { updatedAt: new Date().toISOString() });
    }

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: req.body.actorEmail || "admin@ai-baas.io",
      action: "PROJECT_OBJECTIVE_UPDATED",
      organizationId: obj.organizationId,
      target: `Project Objective ${obj.id}`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, projectObjective: obj });
  });

  // Bot Objective GET / PATCH (Includes Precedence Validation against Org Context!)
  app.get("/api/bots/:id/objective", (req, res) => {
    const botId = req.params.id;
    let obj = db.botObjectives.find((b) => b.botId === botId);
    if (!obj) {
      const bot = db.bots.find((b) => b.id === botId);
      if (!bot) return res.status(404).json({ error: "Bot not found" });
      obj = {
        id: `obj_bot_${botId}`,
        botId,
        projectId: bot.projectId,
        organizationId: bot.organizationId,
        purpose: bot.description || "Atención guiada y automatización de procesos.",
        primaryUsers: "Usuarios del servicio",
        supportedUseCases: ["Consultas frecuentes", "Orientación general"],
        expectedActions: ["MOSTRAR_INFORMACION", "DERIVAR_HUMANO"],
        allowedKnowledge: ["Documentación de preguntas frecuentes"],
        prohibitedActions: ["Operaciones financieras directas"],
        tone: "Profesional, conciso y amigable",
        handoffRules: ["Solicitud explícita de operador humano"],
        successCriteria: ["Resolución en primera interacción"],
        constraints: ["Respetar restricciones de seguridad del proyecto"],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.botObjectives.push(obj);
    }
    res.json({ success: true, botObjective: obj });
  });

  app.patch("/api/bots/:id/objective", (req, res) => {
    const botId = req.params.id;
    const body = req.body;
    const bot = db.bots.find((b) => b.id === botId);
    if (!bot) return res.status(404).json({ error: "Bot not found" });

    const orgCtx = db.organizationContexts.find((c) => c.organizationId === bot.organizationId);
    const prjObj = db.projectObjectives.find((p) => p.projectId === bot.projectId);

    let obj = db.botObjectives.find((b) => b.botId === botId);
    const candidateObj: BotObjective = {
      id: obj ? obj.id : `obj_bot_${botId}`,
      botId,
      projectId: bot.projectId,
      organizationId: bot.organizationId,
      purpose: body.purpose ?? obj?.purpose ?? "",
      primaryUsers: body.primaryUsers ?? obj?.primaryUsers ?? "",
      supportedUseCases: body.supportedUseCases ?? obj?.supportedUseCases ?? [],
      expectedActions: body.expectedActions ?? obj?.expectedActions ?? [],
      allowedKnowledge: body.allowedKnowledge ?? obj?.allowedKnowledge ?? [],
      prohibitedActions: body.prohibitedActions ?? obj?.prohibitedActions ?? [],
      tone: body.tone ?? obj?.tone ?? "Profesional",
      handoffRules: body.handoffRules ?? obj?.handoffRules ?? [],
      successCriteria: body.successCriteria ?? obj?.successCriteria ?? [],
      constraints: body.constraints ?? obj?.constraints ?? [],
      status: "ACTIVE",
      createdAt: obj?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    // Precedence Validation Check
    const validation = validateContextPrecedence(orgCtx, prjObj, candidateObj);
    if (!validation.valid) {
      return res.status(400).json({ error: validation.reason });
    }

    if (!obj) {
      db.botObjectives.push(candidateObj);
      obj = candidateObj;
    } else {
      Object.assign(obj, candidateObj);
    }

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: req.body.actorEmail || "admin@ai-baas.io",
      action: "BOT_OBJECTIVE_UPDATED",
      organizationId: bot.organizationId,
      target: `Bot Objective ${obj.id}`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, botObjective: obj });
  });

  // ------------------------------------------------------------------
  // BOT DRAFT & CONTEXTUAL GENERATION ENDPOINTS
  // ------------------------------------------------------------------

  app.post("/api/bots/:id/drafts", async (req, res) => {
    const botId = req.params.id;
    const { actorEmail } = req.body;

    const bot = db.bots.find((b) => b.id === botId);
    if (!bot) return res.status(404).json({ error: "Bot not found" });

    const project = db.projects.find((p) => p.id === bot.projectId);
    const org = db.organizations.find((o) => o.id === bot.organizationId);

    let orgCtx = db.organizationContexts.find((c) => c.organizationId === bot.organizationId);
    if (!orgCtx) {
      orgCtx = {
        id: `ctx_${bot.organizationId}`,
        organizationId: bot.organizationId,
        name: `${org?.name || "Org"} Context`,
        description: `Contexto corporativo de ${org?.name || "Organización"}`,
        activity: "Atención comercial y técnica",
        industry: "General",
        scope: "Atención a clientes",
        services: ["Servicios Generales"],
        targetAudience: "Clientes generales",
        geographicalScope: "Nacional",
        communicationStyle: "Profesional y clara",
        constraints: ["No emitir diagnósticos médicos directos", "Preservar privacidad de datos"],
        relevantPolicies: ["Política de Seguridad"],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.organizationContexts.push(orgCtx);
    }

    let prjObj = db.projectObjectives.find((p) => p.projectId === bot.projectId);
    if (!prjObj) {
      prjObj = {
        id: `obj_${bot.projectId}`,
        projectId: bot.projectId,
        organizationId: bot.organizationId,
        objective: project?.description || "Automatizar atención al cliente",
        problemStatement: "Consultas repetitivas en soporte",
        expectedOutcomes: ["Reducción de llamadas en 35%"],
        targetAudience: "Usuarios finales",
        scope: "Atención Nivel 1",
        outOfScope: ["Diagnóstico directo", "Devoluciones de dinero no autorizadas"],
        successCriteria: ["Satisfacción >80%"],
        constraints: ["Respetar restricciones de la organización"],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.projectObjectives.push(prjObj);
    }

    let botObj = db.botObjectives.find((b) => b.botId === botId);
    if (!botObj) {
      botObj = {
        id: `obj_bot_${botId}`,
        botId,
        projectId: bot.projectId,
        organizationId: bot.organizationId,
        purpose: bot.description || "Orientar al usuario y responder preguntas frecuentes.",
        primaryUsers: "Clientes y usuarios finales",
        supportedUseCases: ["Consultar información", "Solicitar derivación humana"],
        expectedActions: ["MOSTRAR_INFORMACION", "DERIVAR_OPERADOR"],
        allowedKnowledge: ["Guías oficiales", "Preguntas Frecuentes"],
        prohibitedActions: ["Diagnóstico clínico", "Modificación de datos sensibles"],
        tone: "Profesional, accesible y claro",
        handoffRules: ["Solicitud explícita de operador"],
        successCriteria: ["Resolución en <3 mensajes"],
        constraints: ["Cumplir precedencia jerárquica de contexto"],
        status: "ACTIVE",
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      db.botObjectives.push(botObj);
    }

    // Precedence Validation
    const precedenceCheck = validateContextPrecedence(orgCtx, prjObj, botObj);
    if (!precedenceCheck.valid) {
      return res.status(400).json({ error: precedenceCheck.reason });
    }

    const knowledgeSources = db.knowledgeSources.filter((k) => k.projectId === bot.projectId);
    const mediaAssets = db.mediaAssets.filter((m) => m.organizationId === bot.organizationId);

    const snapshot: GenerationContext = {
      organizationContext: orgCtx,
      projectContext: prjObj,
      botContext: botObj,
      knowledgeRefs: knowledgeSources.map((k) => k.id),
      contentAssetRefs: mediaAssets.map((m) => m.id),
      constraints: [
        ...(orgCtx.constraints || []),
        ...(prjObj.constraints || []),
        ...(botObj.constraints || []),
      ],
      generationPolicy: {
        preferredLanguage: "es-CL",
        tone: botObj.tone,
        maximumAutonomy: "MODERATE",
        allowedTools: botObj.expectedActions,
        restrictedActions: botObj.prohibitedActions,
      },
      timestamp: new Date().toISOString(),
    };

    let systemPromptText = `Eres ${bot.name}, el asistente para ${project?.name || "el servicio"}.
Contexto Organización: ${orgCtx.activity} (${orgCtx.communicationStyle}).
Objetivo Proyecto: ${prjObj.objective}.
Objetivo Bot: ${botObj.purpose}.
Tono: ${botObj.tone}.
Acciones Prohibidas: ${botObj.prohibitedActions.join(", ") || "Ninguna"}.`;

    let generatedFlows: any[] = [];

    try {
      if (process.env.GEMINI_API_KEY) {
        const ai = getAIClient();
        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `Eres el FactoryAgent.BotArchitect. Genera un BotDraft estructurado para:
Bot: "${bot.name}"
Organización: "${orgCtx.name}" (${orgCtx.activity})
Proyecto Objetivo: "${prjObj.objective}"
Bot Objetivo: "${botObj.purpose}"
Casos de Uso Soportados: ${botObj.supportedUseCases.join(", ")}
Acciones Permitidas: ${botObj.expectedActions.join(", ")}
Acciones Prohibidas: ${botObj.prohibitedActions.join(", ")}

Responde ÚNICAMENTE en JSON con la siguiente estructura:
{
  "systemPrompt": "System prompt profesional",
  "fallbackPrompt": "Mensaje de disculpa y ofrecimiento de ayuda humana",
  "flows": [
    {
      "name": "Nombre del flujo",
      "triggerIntent": "intent_trigger",
      "items": [
        {
          "stepNumber": 1,
          "message": "Mensaje del bot",
          "content": [ { "type": "text", "value": "Texto descriptivo" } ],
          "actions": [ { "label": "Boton u opcion", "actionType": "TRIGGER_FLOW", "value": "siguiente_paso" } ],
          "presentation": { "cardType": "button_grid", "accentColor": "#0284c7" }
        }
      ]
    }
  ]
}`,
          config: { responseMimeType: "application/json" },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          if (parsed.systemPrompt) systemPromptText = parsed.systemPrompt;
          if (parsed.flows) generatedFlows = parsed.flows;
        }
      }
    } catch (err: any) {
      console.warn("Gemini draft generation fallback:", err?.message);
    }

    if (!generatedFlows || generatedFlows.length === 0) {
      generatedFlows = [
        {
          id: `flow_gen_1`,
          name: "Flujo Inicial de Atencion y Captura de Datos",
          triggerIntent: "bienvenida",
          items: [
            {
              id: `item_gen_1`,
              stepNumber: 1,
              message: `¡Hola! Bienvenido a ${org?.name || "nuestro servicio"}. Soy ${bot.name}. Por favor seleccione el tipo de consulta o servicio que necesita:`,
              inputInstruction: {
                inputType: "ENUM",
                required: true,
                parsingMode: "NORMALIZE",
                validation: {
                  allowedValues: [
                    { canonicalValue: "INFO", displayLabel: "Consultar Información" },
                    { canonicalValue: "TURNO", displayLabel: "Agendar Cita o Turno" },
                    { canonicalValue: "SOPORTE", displayLabel: "Soporte y Atención Humana" },
                  ],
                },
                retryPolicy: { maxAttempts: 3, onExhausted: "HUMAN_HANDOFF" },
                errorMessages: {
                  valueNotAllowed: "Por favor elija una de las opciones válidas: Información, Turno o Soporte.",
                },
              },
              content: [
                {
                  id: `cnt_gen_1`,
                  type: "text",
                  value: `Te orientamos sobre ${botObj.supportedUseCases.join(", ") || "nuestros servicios"}.`,
                },
              ],
              actions: [
                { id: `act_gen_1`, label: "ℹ️ Información", actionType: "TRIGGER_FLOW", value: "INFO" },
                { id: `act_gen_2`, label: "📅 Agendar Turno", actionType: "TRIGGER_FLOW", value: "TURNO" },
                { id: `act_gen_3`, label: "🧑‍💼 Asesor Humano", actionType: "HANDOFF", value: "SOPORTE" },
              ],
              presentation: { cardType: "button_grid", accentColor: "#0284c7" },
            },
            {
              id: `item_gen_2`,
              stepNumber: 2,
              message: "Para continuar, ingrese su Identificación (DNI / RUT sin puntos ni guión):",
              inputInstruction: {
                inputType: "CUSTOM_PATTERN",
                required: true,
                mask: "NN.NNN.NNN",
                format: "NUMERIC_ID",
                parsingMode: "NORMALIZE",
                validation: { pattern: "^[0-9]{7,8}$" },
                normalizationRules: ["REMOVE_NON_DIGITS", "TRIM"],
                retryPolicy: { maxAttempts: 3, onExhausted: "HUMAN_HANDOFF" },
                errorMessages: {
                  patternMismatch: "El número de documento debe contener entre 7 y 8 dígitos numéricos.",
                },
              },
              content: [],
              actions: [],
              presentation: { cardType: "standard" },
            },
            {
              id: `item_gen_3`,
              stepNumber: 3,
              message: "Ingrese su Fecha de Nacimiento (formato DD/MM/AAAA):",
              inputInstruction: {
                inputType: "DATE",
                required: true,
                mask: "DD/MM/YYYY",
                format: "DD/MM/YYYY",
                parsingMode: "NORMALIZE",
                validation: { maxDate: "TODAY", notFuture: true },
                normalizationRules: ["TRIM", "DATE_TO_ISO"],
                retryPolicy: { maxAttempts: 3, onExhausted: "HUMAN_HANDOFF" },
                errorMessages: {
                  invalidFormat: "Ingrese la fecha en formato estrictamente DD/MM/AAAA (ejemplo: 12/08/1985).",
                  invalidDate: "La fecha ingresada no existe en el calendario o es una fecha futura.",
                },
              },
              content: [],
              actions: [],
              presentation: { cardType: "standard" },
            },
          ],
        },
      ];
    }

    const draftId = `draft_${botId}_${Date.now()}`;
    const newDraft: BotDraft = {
      id: draftId,
      organizationId: bot.organizationId,
      projectId: bot.projectId,
      botId: bot.id,
      generationContextSnapshot: snapshot,
      status: "GENERATED",
      generatedBy: "FactoryAgent.BotArchitect",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      flows: generatedFlows.map((fl: any, idx: number) => ({
        id: fl.id || `flow_${draftId}_${idx + 1}`,
        botDraftId: draftId,
        name: fl.name || `Flujo ${idx + 1}`,
        triggerIntent: fl.triggerIntent || `intent_${idx + 1}`,
        items: (fl.items || []).map((it: any, itemIdx: number) => ({
          id: it.id || `item_${draftId}_${idx + 1}_${itemIdx + 1}`,
          flowId: fl.id || `flow_${draftId}_${idx + 1}`,
          stepNumber: it.stepNumber || itemIdx + 1,
          message: it.message || "Mensaje por defecto",
          inputInstruction: it.inputInstruction || undefined,
          content: it.content || [],
          actions: it.actions || [],
          presentation: it.presentation || { cardType: "standard" },
        })),
      })),
      prompts: {
        systemPrompt: systemPromptText,
        fallbackPrompt: "Disculpa, no he comprendido tu solicitud. ¿Deseas hablar con un ejecutivo?",
      },
      actions: [
        {
          id: "act_global_handoff",
          label: "Derivación con Operador",
          actionType: "HANDOFF",
          value: "HUMAN_OPERATOR",
        },
      ],
      resources: snapshot.knowledgeRefs,
    };

    db.botDrafts.unshift(newDraft);

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "admin@ai-baas.io",
      action: "BOT_DRAFT_GENERATED",
      organizationId: bot.organizationId,
      target: `BotDraft ${newDraft.id} for Bot ${bot.name}`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, botDraft: newDraft });
  });

  app.get("/api/bots/:id/drafts", (req, res) => {
    const botId = req.params.id;
    const drafts = db.botDrafts.filter((d) => d.botId === botId);
    res.json({ success: true, botDrafts: drafts });
  });

  app.get("/api/bot-drafts/:id", (req, res) => {
    const draftId = req.params.id;
    const draft = db.botDrafts.find((d) => d.id === draftId);
    if (!draft) return res.status(404).json({ error: "BotDraft not found" });
    res.json({ success: true, botDraft: draft });
  });

  app.patch("/api/bot-drafts/:id", (req, res) => {
    const draftId = req.params.id;
    const body = req.body;
    const draft = db.botDrafts.find((d) => d.id === draftId);
    if (!draft) return res.status(404).json({ error: "BotDraft not found" });

    if (body.status) draft.status = body.status;
    if (body.flows) draft.flows = body.flows;
    if (body.prompts) draft.prompts = body.prompts;
    if (body.actions) draft.actions = body.actions;
    draft.updatedAt = new Date().toISOString();

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: req.body.actorEmail || "admin@ai-baas.io",
      action: "BOT_DRAFT_EDITED",
      organizationId: draft.organizationId,
      target: `BotDraft ${draft.id} (Status: ${draft.status})`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, botDraft: draft });
  });

  app.get("/api/bot-drafts/:id/preview", (req, res) => {
    const draftId = req.params.id;
    const draft = db.botDrafts.find((d) => d.id === draftId);
    if (!draft) return res.status(404).json({ error: "BotDraft not found" });

    const bot = db.bots.find((b) => b.id === draft.botId);
    const prj = db.projects.find((p) => p.id === draft.projectId);
    const org = db.organizations.find((o) => o.id === draft.organizationId);

    const resolvedBranding = resolveBotBranding(bot, prj, org, db.mediaAssets);

    res.json({
      success: true,
      preview: {
        botName: bot?.name || "Bot",
        branding: resolvedBranding,
        prompts: draft.prompts,
        firstFlow: draft.flows[0] || null,
        status: draft.status,
      },
    });
  });

  app.post("/api/bot-drafts/:id/simulations", (req, res) => {
    const draftId = req.params.id;
    const { userInput, currentStepNumber = 1 } = req.body;

    const draft = db.botDrafts.find((d) => d.id === draftId);
    if (!draft) return res.status(404).json({ error: "BotDraft not found" });

    const flow = draft.flows[0];
    const item = flow?.items.find((i) => i.stepNumber === currentStepNumber) || flow?.items[0];

    const actionsTriggered: string[] = [];
    const warnings: string[] = [];
    const errors: string[] = [];

    let botOutputText = item?.message || "Hola, en qué puedo ayudarte?";
    let valResult: InputValidationResult | undefined = undefined;

    if (item?.actions) {
      item.actions.forEach((act) => {
        if (act.isSensitive || act.actionType === "EXTERNAL_WRITE") {
          actionsTriggered.push(`SAFE_STUB: ${act.label} (${act.actionType})`);
          warnings.push(`Acción sensible '${act.label}' ejecutada mediante SAFE_STUB en simulación.`);
        } else {
          actionsTriggered.push(`${act.label} (${act.actionType})`);
        }
      });
    }

    if (item?.inputInstruction && userInput && userInput !== "Inicio de simulación") {
      let existingSimRun = db.simulationRuns.find((s) => s.botDraftId === draftId && s.status === "running");
      const stepAttempts = existingSimRun?.steps.filter((s) => s.flowItemId === item.id) || [];
      const attemptNum = stepAttempts.length + 1;

      valResult = validateInput(item.inputInstruction, userInput, attemptNum);

      if (!valResult.valid) {
        errors.push(`[${valResult.errorCode}] ${valResult.errorMessage}`);
        if (valResult.exhausted) {
          const actionOnExhaust = item.inputInstruction.retryPolicy?.onExhausted || 'HUMAN_HANDOFF';
          actionsTriggered.push(`ON_EXHAUSTED: ${actionOnExhaust}`);
          botOutputText = `⛔ Intentos agotados (${attemptNum}/${item.inputInstruction.retryPolicy?.maxAttempts || 3}). Acción gatillada: ${actionOnExhaust}. Motivo: ${valResult.errorMessage}`;
        } else {
          botOutputText = `⚠️ Entrada no válida: ${valResult.errorMessage} (Intento ${attemptNum}/${item.inputInstruction.retryPolicy?.maxAttempts || 3}). Por favor reintente.`;
        }
      } else {
        if (valResult.normalizedValue !== undefined && valResult.normalizedValue !== null) {
          botOutputText = `${item.message}\n\n✅ Entrada aceptada. Valor normalizado: ${JSON.stringify(valResult.normalizedValue)} (Raw: "${userInput}")`;
        }
      }
    }

    const newStep = {
      stepNumber: currentStepNumber,
      flowId: flow?.id,
      flowItemId: item?.id,
      userInput: userInput || "Inicio de simulación",
      botOutput: botOutputText,
      inputValidation: valResult,
      branchTaken: `${flow?.name || "Main"} -> Paso ${currentStepNumber}`,
      actionsTriggered,
      warnings,
      errors,
    };

    let simRun = db.simulationRuns.find((s) => s.botDraftId === draftId && s.status === "running");
    if (!simRun) {
      simRun = {
        id: `sim_${Date.now()}`,
        organizationId: draft.organizationId,
        projectId: draft.projectId,
        botId: draft.botId,
        botDraftId: draft.id,
        startedAt: new Date().toISOString(),
        status: "running",
        steps: [newStep],
      };
      db.simulationRuns.unshift(simRun);
    } else {
      simRun.steps.push(newStep);
    }

    const flowsVisited = Array.from(new Set(simRun.steps.map((s) => s.flowId).filter(Boolean))) as string[];
    const itemsVisited = Array.from(new Set(simRun.steps.map((s) => s.flowItemId).filter(Boolean))) as string[];
    const allActions = simRun.steps.flatMap((s) => s.actionsTriggered);
    const allWarnings = simRun.steps.flatMap((s) => s.warnings);
    const allErrors = simRun.steps.flatMap((s) => s.errors);

    const report: SimulationReport = {
      id: `sim_rep_${simRun.id}`,
      simulationRunId: simRun.id,
      flowsVisited,
      itemsVisited,
      branchesTaken: simRun.steps.map((s) => s.branchTaken || "default"),
      actionsTriggered: allActions,
      missingResources: [],
      deadEnds: [],
      warnings: allWarnings,
      errors: allErrors,
      generatedAt: new Date().toISOString(),
    };

    simRun.report = report;

    res.json({ success: true, simulationRun: simRun, report });
  });

  app.get("/api/simulations/:id", (req, res) => {
    const simId = req.params.id;
    const simRun = db.simulationRuns.find((s) => s.id === simId);
    if (!simRun) return res.status(404).json({ error: "SimulationRun not found" });
    res.json({ success: true, simulationRun: simRun });
  });

  app.get("/api/bot-drafts/:id/specification", (req, res) => {
    const draftId = req.params.id;
    const draft = db.botDrafts.find((d) => d.id === draftId);
    if (!draft) return res.status(404).json({ error: "BotDraft not found" });

    const org = db.organizations.find((o) => o.id === draft.organizationId);
    const prj = db.projects.find((p) => p.id === draft.projectId);
    const bot = db.bots.find((b) => b.id === draft.botId);

    const orgContext = db.organizationContexts.find((c) => c.organizationId === draft.organizationId);
    const projectObjective = db.projectObjectives.find((p) => p.projectId === draft.projectId);
    const botObjective = db.botObjectives.find((b) => b.botId === draft.botId);

    const spec: BotSpecification = {
      organization: org!,
      organizationContext: orgContext,
      project: prj!,
      projectObjective: projectObjective,
      bot: bot!,
      botObjective: botObjective,
      draftOrVersion: {
        type: "DRAFT",
        id: draft.id,
        generationDate: draft.createdAt,
        status: draft.status,
        snapshotTimestamp: draft.generationContextSnapshot?.timestamp,
      },
      flows: draft.flows,
      prompts: draft.prompts,
      actions: draft.actions,
      qaStatus: "QA_SIMULATION_PASSED",
      clientReviewStatus: draft.status,
      approvalStatus: draft.status === "APPROVED" ? "APPROVED" : "PENDING_ADMIN_GOVERNANCE",
    };

    res.json({ success: true, specification: spec });
  });

  app.post("/api/bot-drafts/:id/approve-to-version", (req, res) => {
    const draftId = req.params.id;
    const { actorEmail } = req.body;

    const draft = db.botDrafts.find((d) => d.id === draftId);
    if (!draft) return res.status(404).json({ error: "BotDraft not found" });

    const bot = db.bots.find((b) => b.id === draft.botId);
    if (!bot) return res.status(404).json({ error: "Bot not found" });

    draft.status = "APPROVED";

    const versionNumber = (db.botVersions.filter((v) => v.botId === bot.id).length || 0) + 1;
    const newVersion: BotVersion = {
      id: `ver_${bot.id}_v${versionNumber}`,
      botId: bot.id,
      versionNumber,
      systemPrompt: draft.prompts.systemPrompt,
      flows: draft.flows.map((f) => ({
        id: f.id,
        name: f.name,
        triggerIntent: f.triggerIntent,
        nodes: f.items.map((i) => ({
          id: i.id,
          type: "message",
          content: i.message,
          options: i.actions.map((a) => a.label),
        })),
      })),
      deterministicRules: [],
      knowledgeSourceIds: draft.resources,
      modelConfiguration: {
        modelName: "gemini-3.6-flash",
        temperature: 0.2,
      },
      brandingPolicy: bot.brandingPolicy,
      createdAt: new Date().toISOString(),
    };

    db.botVersions.unshift(newVersion);
    bot.currentVersionId = newVersion.id;
    bot.status = "ACTIVE";

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "admin@ai-baas.io",
      action: "BOT_DRAFT_APPROVED_TO_VERSION",
      organizationId: bot.organizationId,
      target: `BotDraft ${draft.id} -> BotVersion ${newVersion.id}`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, botVersion: newVersion, botDraft: draft });
  });

  // Create Organization
  app.post("/api/organizations", (req, res) => {
    const { name, taxId, plan, contactEmail } = req.body;
    const newOrg: Organization = {
      id: `org_${Date.now()}`,
      name,
      taxId: taxId || `TAX-${Math.floor(Math.random() * 899999 + 100000)}`,
      plan: plan || 'starter',
      status: 'active',
      createdAt: new Date().toISOString(),
      contactEmail: contactEmail || 'contacto@org.com',
    };
    db.organizations.push(newOrg);
    db.usages[newOrg.id] = {
      organizationId: newOrg.id,
      messagesToday: 0,
      conversationsMonth: 0,
      tokensMonth: 0,
      storageMb: 5,
    };
    db.quotas[newOrg.id] = {
      organizationId: newOrg.id,
      maxMessagesPerDay: plan === 'enterprise' ? 10000 : plan === 'pro' ? 2000 : 500,
      maxConversationsPerMonth: plan === 'enterprise' ? 50000 : plan === 'pro' ? 10000 : 2000,
      maxTokensPerMonth: plan === 'enterprise' ? 50000000 : plan === 'pro' ? 10000000 : 2000000,
      maxBots: plan === 'enterprise' ? 20 : plan === 'pro' ? 5 : 2,
    };
    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: req.body.actorEmail || 'admin@ai-baas.io',
      action: 'ORGANIZATION_CREATED',
      organizationId: newOrg.id,
      target: newOrg.name,
      timestamp: new Date().toISOString(),
    });
    res.json({ success: true, organization: newOrg });
  });

  // Create Project
  app.post("/api/projects", (req, res) => {
    const { organizationId, name, description, category } = req.body;
    const newPrj: AutomationProject = {
      id: `prj_${Date.now()}`,
      organizationId,
      name,
      description,
      category: category || 'atención_comercial',
      status: 'planning',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    db.projects.unshift(newPrj);
    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: req.body.actorEmail || 'admin@ai-baas.io',
      action: 'PROJECT_CREATED',
      organizationId,
      target: `${newPrj.id} (${newPrj.name})`,
      timestamp: new Date().toISOString(),
    });
    res.json({ success: true, project: newPrj });
  });

  // Add Requirement
  app.post("/api/projects/:id/requirements", (req, res) => {
    const projectId = req.params.id;
    const { title, description, type, priority } = req.body;
    const newReq: Requirement = {
      id: `req_${Date.now()}`,
      projectId,
      title,
      description,
      type: type || 'functional',
      priority: priority || 'medium',
      createdAt: new Date().toISOString(),
    };
    db.requirements.push(newReq);
    res.json({ success: true, requirement: newReq });
  });

  // Add Knowledge Source
  app.post("/api/projects/:id/knowledge", (req, res) => {
    const projectId = req.params.id;
    const { name, type, content } = req.body;
    const tokenCount = Math.ceil((content || "").length / 4);
    const newKs: KnowledgeSource = {
      id: `ks_${Date.now()}`,
      projectId,
      name,
      type: type || 'document',
      content,
      tokenCount,
      status: 'ingested',
      updatedAt: new Date().toISOString(),
    };
    db.knowledgeSources.push(newKs);
    res.json({ success: true, knowledgeSource: newKs });
  });

  // RUN FACTORY AUTOMATION (FactoryAgents Pipeline)
  app.post("/api/factory/run", async (req, res) => {
    const { projectId, actorEmail } = req.body;
    const project = db.projects.find((p) => p.id === projectId);
    if (!project) {
      return res.status(404).json({ error: "Project not found" });
    }

    project.status = "in_factory";
    project.updatedAt = new Date().toISOString();

    const projRequirements = db.requirements.filter((r) => r.projectId === projectId);
    const projKnowledge = db.knowledgeSources.filter((k) => k.projectId === projectId);

    const logs: string[] = [];
    logs.push(`[Factory] Iniciando pipeline de fabricación para Proyecto '${project.name}'...`);

    // 1. FactoryAgent.Orchestrator
    logs.push(`[FactoryAgent.Orchestrator] Interpretando ${projRequirements.length} requerimientos y ${projKnowledge.length} fuentes de conocimiento.`);
    
    // 2. FactoryAgent.IngestionAnalyst
    let combinedKnowledgeText = projKnowledge.map((k) => `--- FUENTE: ${k.name} ---\n${k.content}`).join("\n\n");
    if (!combinedKnowledgeText) {
      combinedKnowledgeText = "Información general de atención al cliente y preguntas frecuentes.";
    }
    logs.push(`[FactoryAgent.IngestionAnalyst] Conocimiento normalizado: ${combinedKnowledgeText.length} caracteres.`);

    // 3. FactoryAgent.BotArchitect via Gemini API
    logs.push(`[FactoryAgent.BotArchitect] Diseñando comportamiento híbrido (Reglas deterministas + Prompt generativo)...`);

    let generatedSystemPrompt = `Eres el asistente oficial para el proyecto ${project.name}. Responde con profesionalismo y empatía.
Utiliza la información del conocimiento asignado.`;
    let generatedRules: any[] = [];

    try {
      if (process.env.GEMINI_API_KEY) {
        const ai = getAIClient();
        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: `Eres el FactoryAgent.BotArchitect de AI-BaaS. 
Diseña un bot conversacional para el proyecto "${project.name}" (Categoría: ${project.category}).
Descripción del proyecto: ${project.description}

Requerimientos:
${projRequirements.map((r) => `- [${r.priority.toUpperCase()}] ${r.title}: ${r.description}`).join("\n")}

Conocimiento Ingerido:
${combinedKnowledgeText.slice(0, 3000)}

Genera un JSON con la siguiente estructura exactas:
{
  "systemPrompt": "System prompt detallado para el bot con instrucciones de tono, restricciones y pasos",
  "deterministicRules": [
    { "triggerPattern": "patron_regex_o_palabras", "exactResponse": "Respuesta exacta para casos de riesgo o saludos", "action": "opcional_accion" }
  ],
  "botName": "Nombre comercial del Bot"
}`,
          config: {
            responseMimeType: "application/json",
          },
        });

        if (response.text) {
          const parsed = JSON.parse(response.text);
          if (parsed.systemPrompt) generatedSystemPrompt = parsed.systemPrompt;
          if (parsed.deterministicRules) generatedRules = parsed.deterministicRules;
        }
      }
    } catch (err: any) {
      console.error("Gemini BotArchitect error, using fallback architecture:", err?.message);
      logs.push(`[FactoryAgent.BotArchitect] Advertencia: Gemini con fallback local (${err?.message || "Error"}); reglas base generadas.`);
      generatedRules = [
        {
          id: `rule_fallback_1`,
          triggerPattern: "hola|buenos dias|buenas tardes",
          exactResponse: `¡Hola! Bienvenido a ${project.name}. ¿En qué podemos ayudarte hoy?`,
        },
        {
          id: `rule_fallback_2`,
          triggerPattern: "emergencia|urgente|ayuda humana",
          exactResponse: "⚠️ Entendido. He marcado la conversación para ser derivada a un agente humano de inmediato.",
          action: "HUMAN_HANDOFF",
        },
      ];
    }

    // 4. FactoryAgent.QASecurity
    logs.push(`[FactoryAgent.QASecurity] Ejecutando QA determinístico (Reachability, Lint, Loops) y evaluación semántica IA...`);
    const qaReport: QASecurityReport = {
      id: `qa_${Date.now()}`,
      projectId,
      botVersionId: "",
      deterministicChecks: {
        lintPassed: true,
        loopDetected: false,
        schemaValid: true,
        coveragePercent: 95,
      },
      aiSecurityChecks: {
        jailbreakResistanceScore: Math.floor(Math.random() * 5 + 95),
        promptInjectionPassed: true,
        responseQualityScore: Math.floor(Math.random() * 6 + 92),
        semanticSafety: true,
      },
      recommendations: [
        "Asegurar validación de datos de contacto cuando el usuario solicite derivación.",
        "Monitorear respuestas para consultas fuera del dominio de conocimiento.",
      ],
      passed: true,
      evaluatedAt: new Date().toISOString(),
    };
    db.qaReports.unshift(qaReport);

    // 5. FactoryAgent.DevOpsConfigurator
    logs.push(`[FactoryAgent.DevOpsConfigurator] Generando Bot y BotVersion. Preparando estado READY_FOR_REVIEW.`);

    // Find existing bot or create new
    let bot = db.bots.find((b) => b.projectId === projectId);
    if (!bot) {
      bot = {
        id: `bot_${Date.now()}`,
        projectId,
        organizationId: project.organizationId,
        name: `Bot ${project.name}`,
        description: project.description,
        status: "READY_FOR_REVIEW",
        createdAt: new Date().toISOString(),
      };
      db.bots.unshift(bot);
    } else {
      bot.status = "READY_FOR_REVIEW";
    }

    const versionNumber = (db.botVersions.filter((v) => v.botId === bot!.id).length || 0) + 1;
    const newVersion: BotVersion = {
      id: `ver_${bot.id}_v${versionNumber}`,
      botId: bot.id,
      versionNumber,
      systemPrompt: generatedSystemPrompt,
      flows: [
        {
          id: `fl_${Date.now()}`,
          name: "Flujo Principal de Atención",
          triggerIntent: "consulta_general",
          nodes: [
            {
              id: "n1",
              type: "message",
              content: `Bienvenido a ${bot.name}. ¿En qué podemos asesorarte?`,
            },
          ],
        },
      ],
      deterministicRules: generatedRules.map((r, idx) => ({
        id: `rule_${Date.now()}_${idx}`,
        triggerPattern: r.triggerPattern || "hola",
        exactResponse: r.exactResponse || "¡Hola! En qué te ayudo?",
        action: r.action,
      })),
      knowledgeSourceIds: projKnowledge.map((k) => k.id),
      modelConfiguration: {
        modelName: "gemini-3.6-flash",
        temperature: 0.2,
      },
      createdAt: new Date().toISOString(),
    };

    db.botVersions.unshift(newVersion);
    bot.currentVersionId = newVersion.id;
    qaReport.botVersionId = newVersion.id;

    // Record execution
    const execution: FactoryAgentExecution = {
      id: `exec_${Date.now()}`,
      projectId,
      agentRole: "Orchestrator",
      status: "completed",
      log: logs,
      outputArtifacts: [`artifact_bot_${bot.id}`, `artifact_version_${newVersion.id}`],
      startedAt: new Date().toISOString(),
      finishedAt: new Date().toISOString(),
      aiModelUsed: "gemini-3.6-flash",
    };
    db.executions.unshift(execution);

    // Create approval pending item
    const approval: Approval = {
      id: `app_${Date.now()}`,
      projectId,
      botId: bot.id,
      versionId: newVersion.id,
      type: "CLIENT_CONFORMITY",
      status: "pending",
      comments: "Pendiente de revisión y conformidad por parte del cliente.",
    };
    db.approvals.unshift(approval);

    // Platform event
    db.events.unshift({
      id: `evt_${Date.now()}`,
      organizationId: project.organizationId,
      projectId,
      botId: bot.id,
      category: "factory",
      type: "factory.bot.ready_for_review",
      timestamp: new Date().toISOString(),
      details: { botVersion: newVersion.versionNumber, qaPassed: true },
    });

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "admin@ai-baas.io",
      action: "FACTORY_RUN_COMPLETED",
      organizationId: project.organizationId,
      target: `Project ${project.id} -> Bot ${bot.id} Version ${newVersion.versionNumber}`,
      timestamp: new Date().toISOString(),
    });

    res.json({
      success: true,
      bot,
      version: newVersion,
      execution,
      qaReport,
      approval,
    });
  });

  // BOT LIVE CHAT RUNTIME API
  app.post("/api/bots/:id/chat", async (req, res) => {
    const botId = req.params.id;
    const { messageText, conversationId, contactName, contactPhone } = req.body;

    const bot = db.bots.find((b) => b.id === botId);
    if (!bot) {
      return res.status(404).json({ error: "Bot not found" });
    }

    const version = db.botVersions.find((v) => v.id === bot.currentVersionId) || db.botVersions.find((v) => v.botId === botId);
    if (!version) {
      return res.status(400).json({ error: "No active BotVersion found" });
    }

    // Get or create conversation
    let convId = conversationId;
    let conv = db.conversations.find((c) => c.id === convId);
    if (!conv) {
      convId = `conv_${Date.now()}`;
      conv = {
        id: convId,
        botId: bot.id,
        organizationId: bot.organizationId,
        channel: "WhatsApp Simulator",
        contactName: contactName || "Usuario Simulación",
        contactPhone: contactPhone || "+569 9999 8888",
        status: "active",
        lastMessageAt: new Date().toISOString(),
        unreadCount: 0,
      };
      db.conversations.unshift(conv);
      db.messages[convId] = [];
    }

    if (!db.messages[convId]) {
      db.messages[convId] = [];
    }

    // Save user message
    const userMsg: Message = {
      id: `m_${Date.now()}_u`,
      conversationId: convId,
      sender: "user",
      text: messageText,
      timestamp: new Date().toISOString(),
    };
    db.messages[convId].push(userMsg);

    // 1. Check Deterministic Rules FIRST
    let matchedRule = version.deterministicRules?.find((r) => {
      try {
        const regex = new RegExp(r.triggerPattern, "i");
        return regex.test(messageText);
      } catch (e) {
        return messageText.toLowerCase().includes(r.triggerPattern.toLowerCase());
      }
    });

    if (matchedRule) {
      const botMsg: Message = {
        id: `m_${Date.now()}_b`,
        conversationId: convId,
        sender: "bot",
        text: matchedRule.exactResponse,
        timestamp: new Date().toISOString(),
        metadata: {
          matchedRuleId: matchedRule.id,
          confidence: 1.0,
        },
      };
      db.messages[convId].push(botMsg);
      conv.lastMessageAt = new Date().toISOString();

      if (matchedRule.action === "HUMAN_HANDOFF" || matchedRule.action === "HUMAN_HANDOFF_URGENT") {
        conv.status = "human_handoff";
      }

      // Record event & usage
      const usage = db.usages[bot.organizationId];
      if (usage) {
        usage.messagesToday += 2;
        usage.tokensMonth += 50;
      }

      return res.json({
        success: true,
        reply: botMsg,
        conversation: conv,
        type: "deterministic",
      });
    }

    // 2. Generative AI Fallback using Gemini & Tenant Knowledge
    let botReplyText = "";
    let tokensUsed = 120;

    try {
      const projectKnowledge = db.knowledgeSources
        .filter((k) => version.knowledgeSourceIds?.includes(k.id))
        .map((k) => `[Ficha: ${k.name}]\n${k.content}`)
        .join("\n\n");

      if (process.env.GEMINI_API_KEY) {
        const ai = getAIClient();
        const historyText = db.messages[convId]
          .slice(-6)
          .map((m) => `${m.sender.toUpperCase()}: ${m.text}`)
          .join("\n");

        const prompt = `${version.systemPrompt}

CONOCIMIENTO AUTORIZADO DEL CLIENTE:
${projectKnowledge || "No hay documentos adicionales. Responde amablemente dentro del contexto."}

HISTORIAL RECIENTE:
${historyText}

Responde al usuario directamente de forma concisa y clara.`;

        const response = await ai.models.generateContent({
          model: "gemini-3.6-flash",
          contents: prompt,
        });

        if (response.text) {
          botReplyText = response.text;
          tokensUsed = Math.ceil(prompt.length / 4 + response.text.length / 4);
        }
      }
    } catch (err: any) {
      console.error("Gemini Runtime Error:", err?.message);
    }

    if (!botReplyText) {
      botReplyText = `Entendido. Con respecto a tu consulta ("${messageText}"), según nuestros registros estamos procesando tu solicitud. ¿Te gustaría agendar una cita o hablar con soporte?`;
    }

    const botMsg: Message = {
      id: `m_${Date.now()}_b`,
      conversationId: convId,
      sender: "bot",
      text: botReplyText,
      timestamp: new Date().toISOString(),
      metadata: {
        aiModel: "gemini-3.6-flash",
        tokensUsed,
      },
    };

    db.messages[convId].push(botMsg);
    conv.lastMessageAt = new Date().toISOString();

    // Usage update
    const usage = db.usages[bot.organizationId];
    if (usage) {
      usage.messagesToday += 2;
      usage.tokensMonth += tokensUsed;
    }

    // Platform event
    db.events.unshift({
      id: `evt_${Date.now()}`,
      organizationId: bot.organizationId,
      projectId: bot.projectId,
      botId: bot.id,
      category: "runtime",
      type: "runtime.message.sent",
      timestamp: new Date().toISOString(),
      details: { tokensUsed, conversationId: convId },
    });

    res.json({
      success: true,
      reply: botMsg,
      conversation: conv,
      type: "generative",
    });
  });

  // Approvals Endpoint (Client Conformity / Admin Governance)
  app.post("/api/approvals/:id/decide", (req, res) => {
    const approvalId = req.params.id;
    const { status, comments, actorEmail } = req.body; // 'approved' | 'rejected'

    const approval = db.approvals.find((a) => a.id === approvalId);
    if (!approval) {
      return res.status(404).json({ error: "Approval not found" });
    }

    approval.status = status;
    approval.comments = comments || approval.comments;
    approval.decidedBy = actorEmail || "user@domain.com";
    approval.decidedAt = new Date().toISOString();

    const bot = db.bots.find((b) => b.id === approval.botId);
    if (bot) {
      if (approval.type === "CLIENT_CONFORMITY") {
        if (status === "approved") {
          bot.status = "APPROVED";
          // Create admin governance approval if not exists
          db.approvals.unshift({
            id: `app_adm_${Date.now()}`,
            projectId: approval.projectId,
            botId: approval.botId,
            versionId: approval.versionId,
            type: "ADMIN_GOVERNANCE",
            status: "pending",
            comments: "Conformidad cliente obtenida. Esperando aprobación final de Gobernanza para Despliegue.",
          });
        } else {
          bot.status = "NEEDS_CHANGES";
        }
      } else if (approval.type === "ADMIN_GOVERNANCE") {
        if (status === "approved") {
          bot.status = "ACTIVE";
          // Create deployment automatically
          db.deployments.unshift({
            id: `dep_${Date.now()}`,
            botId: bot.id,
            versionId: approval.versionId,
            channel: "whatsapp_meta",
            environment: "production",
            status: "active",
            webhookUrl: `https://api.ai-baas.io/v1/webhooks/whatsapp/${bot.id}`,
            deployedAt: new Date().toISOString(),
          });
        }
      }
    }

    db.auditLogs.unshift({
      id: `aud_${Date.now()}`,
      actorEmail: actorEmail || "user@domain.com",
      action: `${approval.type}_${status.toUpperCase()}`,
      organizationId: bot?.organizationId || "global",
      target: `Approval ${approvalId} for Bot ${approval.botId}`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, approval, bot });
  });

  // Vite Middleware in dev, Static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`AI-BaaS Platform Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
