import React, { useState, useEffect, useRef } from 'react';
import {
  Send,
  Bot as BotIcon,
  User,
  ShieldAlert,
  Zap,
  CheckCheck,
  RefreshCw,
  PhoneCall,
  Activity,
  Cpu,
  Sparkles,
  Image as ImageIcon,
} from 'lucide-react';
import { Bot, Message, Conversation, Organization, AutomationProject, MediaAsset } from '../types';
import { resolveBotBranding } from '../lib/brandingResolver';
import { BrandingLogoBar } from './BrandingLogoBar';

interface RuntimeSimulatorProps {
  bots: Bot[];
  selectedBotId?: string;
  messages: Record<string, Message[]>;
  conversations: Conversation[];
  onSendMessage: (
    botId: string,
    messageText: string,
    conversationId?: string
  ) => Promise<{ reply: Message; conversation: Conversation; type: string }>;
  selectedOrgId: string;
  organizations?: Organization[];
  projects?: AutomationProject[];
  mediaAssets?: MediaAsset[];
  onOpenBrandingForBot?: (botId: string) => void;
}

export const RuntimeSimulator: React.FC<RuntimeSimulatorProps> = ({
  bots,
  selectedBotId,
  messages,
  conversations,
  onSendMessage,
  selectedOrgId,
  organizations = [],
  projects = [],
  mediaAssets = [],
  onOpenBrandingForBot,
}) => {
  const orgBots = bots.filter((b) => b.organizationId === selectedOrgId);
  const [activeBotId, setActiveBotId] = useState<string>(
    selectedBotId || orgBots[0]?.id || bots[0]?.id || ''
  );

  useEffect(() => {
    if (selectedBotId) {
      setActiveBotId(selectedBotId);
    } else if (orgBots.length > 0 && !orgBots.some((b) => b.id === activeBotId)) {
      setActiveBotId(orgBots[0].id);
    }
  }, [selectedBotId, orgBots]);

  const activeBot = bots.find((b) => b.id === activeBotId) || orgBots[0];
  const botConversations = conversations.filter((c) => c.botId === activeBot?.id);
  const [activeConvId, setActiveConvId] = useState<string>(botConversations[0]?.id || '');

  useEffect(() => {
    if (botConversations.length > 0) {
      setActiveConvId(botConversations[0].id);
    } else {
      setActiveConvId('');
    }
  }, [activeBotId]);

  const currentMessages = activeConvId && messages[activeConvId] ? messages[activeConvId] : [];

  const [inputMessage, setInputMessage] = useState('');
  const [isSending, setIsSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [currentMessages, isSending]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputMessage.trim() || !activeBot || isSending) return;

    const textToSend = inputMessage;
    setInputMessage('');
    setIsSending(true);

    try {
      const res = await onSendMessage(activeBot.id, textToSend, activeConvId);
      if (res && res.conversation) {
        setActiveConvId(res.conversation.id);
      }
    } catch (err) {
      console.error('Chat error:', err);
    } finally {
      setIsSending(false);
    }
  };

  const handleNewConversation = () => {
    setActiveConvId('');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/60 p-6 rounded-2xl border border-slate-800 backdrop-blur flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <Activity className="w-6 h-6 text-emerald-400" />
            <h1 className="text-xl font-bold text-white tracking-tight">
              Runtime Execution Simulator (WhatsApp / Web)
            </h1>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Simula interacciones reales con el motor de ejecución desacoplado. Evalúa reglas deterministas vs respuestas generativas Gemini en tiempo real.
          </p>
        </div>

        {/* Bot Selector Dropdown */}
        <div className="flex items-center space-x-2 bg-slate-950 p-2 rounded-xl border border-slate-800">
          <BotIcon className="w-4 h-4 text-indigo-400" />
          <select
            value={activeBotId}
            onChange={(e) => setActiveBotId(e.target.value)}
            className="bg-transparent text-xs text-white focus:outline-none cursor-pointer font-bold"
          >
            {orgBots.map((b) => (
              <option key={b.id} value={b.id} className="bg-slate-900 text-white">
                {b.name} ({b.status})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* WhatsApp Window Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[600px]">
        {/* Conversations List */}
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4 space-y-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                Sesiones ({botConversations.length})
              </span>
              <button
                onClick={handleNewConversation}
                className="p-1 bg-indigo-600/20 text-indigo-300 hover:bg-indigo-600 hover:text-white rounded-lg transition text-xs flex items-center gap-1 px-2 font-medium"
              >
                + Nueva
              </button>
            </div>

            <div className="space-y-2 overflow-y-auto max-h-[480px]">
              {botConversations.map((c) => {
                const isSelected = c.id === activeConvId;
                return (
                  <div
                    key={c.id}
                    onClick={() => setActiveConvId(c.id)}
                    className={`p-3 rounded-xl border cursor-pointer transition ${
                      isSelected
                        ? 'bg-slate-800 border-indigo-500 text-white shadow'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-xs text-slate-200">{c.contactName}</span>
                      <span className="text-[10px] text-slate-500">
                        {new Date(c.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-400 font-mono mt-0.5">{c.contactPhone}</p>
                    {c.status === 'human_handoff' && (
                      <span className="mt-1 inline-flex items-center gap-1 text-[9px] font-bold text-red-400 uppercase">
                        <PhoneCall className="w-3 h-3" /> Derivado a Humano
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="p-3 bg-slate-950 rounded-xl border border-slate-800/80 text-[11px] text-slate-400 font-mono">
            <span>Runtime Engine: Active</span>
          </div>
        </div>

        {/* Chat Window */}
        <div className="lg:col-span-3 bg-slate-950 rounded-2xl border border-slate-800 flex flex-col justify-between overflow-hidden shadow-2xl">
          {/* Chat Header */}
          <div className="p-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between flex-wrap gap-3">
            <div className="flex items-center space-x-3">
              <div className="w-9 h-9 rounded-full bg-emerald-600/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center">
                <BotIcon className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-white">{activeBot?.name || 'Bot Selected'}</h3>
                <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  WhatsApp Multi-Tenant Adapter Online
                </span>
              </div>
            </div>

            {/* Resolved Branding Logos */}
            {activeBot && (() => {
              const prj = projects.find((p) => p.id === activeBot.projectId);
              const org = organizations.find((o) => o.id === activeBot.organizationId);
              const resolvedBranding = resolveBotBranding(activeBot, prj, org, mediaAssets);

              return (
                <div className="flex items-center gap-2">
                  <BrandingLogoBar resolved={resolvedBranding} size="sm" showLabels={false} />
                  {onOpenBrandingForBot && (
                    <button
                      onClick={() => onOpenBrandingForBot(activeBot.id)}
                      className="p-1 text-slate-400 hover:text-indigo-300 bg-slate-800 rounded-lg text-xs"
                      title="Configurar Branding de este Bot"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            })()}

            <button
              onClick={() => setActiveConvId('')}
              className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg text-xs"
              title="Reiniciar chat"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Scroll Area */}
          <div className="p-4 space-y-4 overflow-y-auto flex-1 bg-slate-950/90">
            {currentMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-500 text-xs space-y-2 py-12">
                <Sparkles className="w-8 h-8 text-indigo-400 animate-bounce" />
                <span>Inicia una conversación para interactuar con el Bot en tiempo real.</span>
                <span className="text-[11px] text-slate-600">
                  Prueba enviando: "Hola", "Quiero agendar hora" o "Tengo una emergencia"
                </span>
              </div>
            ) : (
              currentMessages.map((msg) => {
                const isUser = msg.sender === 'user';
                return (
                  <div
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-2xl p-3.5 text-xs shadow-md space-y-1 ${
                        isUser
                          ? 'bg-indigo-600 text-white rounded-tr-none'
                          : 'bg-slate-900 border border-slate-800 text-slate-100 rounded-tl-none'
                      }`}
                    >
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

                      <div className="flex items-center justify-end space-x-2 text-[9px] text-slate-400 pt-1">
                        <span>
                          {new Date(msg.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                        {isUser && <CheckCheck className="w-3 h-3 text-indigo-200" />}
                      </div>

                      {/* Bot metadata badge */}
                      {!isUser && msg.metadata && (
                        <div className="mt-2 pt-1.5 border-t border-slate-800 text-[10px] flex items-center gap-2 font-mono text-slate-400">
                          {msg.metadata.matchedRuleId ? (
                            <span className="text-emerald-400 font-bold flex items-center gap-1">
                              <Zap className="w-3 h-3" /> Regla Determinista
                            </span>
                          ) : (
                            <span className="text-purple-400 font-bold flex items-center gap-1">
                              <Cpu className="w-3 h-3" /> Gemini 3.6 Flash ({msg.metadata.tokensUsed || 140} tokens)
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}

            {isSending && (
              <div className="flex justify-start">
                <div className="bg-slate-900 border border-slate-800 text-slate-400 rounded-2xl rounded-tl-none p-3 text-xs flex items-center space-x-2 animate-pulse">
                  <Cpu className="w-4 h-4 text-purple-400 animate-spin" />
                  <span>Procesando consulta en el Runtime de AI-BaaS...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form onSubmit={handleSend} className="p-3 bg-slate-900 border-t border-slate-800 flex gap-2">
            <input
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Escribe un mensaje en español (ej: Hola, agendar hora, dolor fuerte)..."
              className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-indigo-500"
            />
            <button
              type="submit"
              disabled={!inputMessage.trim() || isSending}
              className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition shadow"
            >
              <span>Enviar</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
