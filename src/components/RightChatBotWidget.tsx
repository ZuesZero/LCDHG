import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Send,
  X,
  Bot,
  Phone,
  Copy,
  Check,
  ExternalLink,
  Sparkles,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import { Language } from '../types';
import { useAuth } from '../context/AuthContext';

interface RightChatBotWidgetProps {
  language: Language;
  activePage: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
}

const WHATSAPP_CLUB_NUMBER_KEY = 'compas_whatsapp_club_number_v1';

function loadSavedClubPhone(): string {
  try {
    return localStorage.getItem(WHATSAPP_CLUB_NUMBER_KEY) || '';
  } catch {
    return '';
  }
}

function saveClubPhone(phone: string): void {
  try {
    const trimmed = phone.trim();
    if (trimmed) {
      localStorage.setItem(WHATSAPP_CLUB_NUMBER_KEY, trimmed);
    } else {
      localStorage.removeItem(WHATSAPP_CLUB_NUMBER_KEY);
    }
  } catch {
    // ignore
  }
}

function sanitizePhoneForWa(phone: string): string {
  return phone.replace(/[^\d]/g, '');
}

function renderFormattedMessage(text: string, isUser: boolean): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong
          key={idx}
          className={isUser ? 'font-bold text-black' : 'font-bold text-white'}
        >
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em
          key={idx}
          className={isUser ? 'italic text-black' : 'italic text-[#e5b83b]'}
        >
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function buildWhatsAppUrl(phone: string, text: string): string {
  const digits = sanitizePhoneForWa(phone);
  const encodedText = encodeURIComponent(text.trim());
  if (digits.length >= 7) {
    return `https://wa.me/${digits}?text=${encodedText}`;
  }
  return `https://wa.me/?text=${encodedText}`;
}

export const RightChatBotWidget: React.FC<RightChatBotWidgetProps> = ({
  language,
  activePage,
}) => {
  const { isAuthorizedUser } = useAuth();
  const isEs = language === 'ES';

  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'whatsapp'>('chat');

  const initialGreeting = isEs
    ? '¡Hola! Soy el asistente de Los Compas De Hierro GDL. Pregúntame sobre horarios en Bosque Los Colomos, MMA y Box en Club Kukulkan, labor social o redacta aquí mismo tu mensaje de WhatsApp.'
    : 'Hello! I am the Los Compas De Hierro GDL assistant. Ask me about Bosque Los Colomos schedules, MMA & Box at Kukulkan Club, social labor, or prepare a WhatsApp message right here.';

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: initialGreeting,
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // WhatsApp composer state
  const [clubDefaultPhone, setClubDefaultPhone] = useState<string>(loadSavedClubPhone);
  const [waPhone, setWaPhone] = useState<string>(loadSavedClubPhone);
  const [waMessage, setWaMessage] = useState<string>(() =>
    isEs
      ? 'Hola equipo de Los Compas De Hierro GDL, me gustaría recibir más información para unirme a los entrenamientos.'
      : 'Hi Los Compas De Hierro GDL team, I would like more information about joining training sessions.'
  );
  const [copiedWa, setCopiedWa] = useState(false);
  const [savedDefaultPhoneNotice, setSavedDefaultPhoneNotice] = useState(false);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);

  // Keep welcome message synced when language changes if no user messages yet
  useEffect(() => {
    setMessages((prev) => {
      if (prev.length === 1 && prev[0].id === 'welcome') {
        return [{ id: 'welcome', role: 'model', text: initialGreeting }];
      }
      return prev;
    });
  }, [initialGreeting]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen, activeTab]);

  const sendMessageToBot = async (textOverride?: string) => {
    const trimmed = (textOverride ?? inputText).trim();
    if (!trimmed || isSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const historyPayload = messages
      .filter((m) => m.id !== 'welcome')
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInputText('');
    setChatError(null);

    if (trimmed === 'Info MMA y Box Club Kukulkan') {
      const kukulkanReply: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: 'En **MMA y Box · Club Kukulkan** entrenamos los Domingos de 1:00 pm a 4:00 pm, además de contar con sesiones entre semana. Nos enfocamos en actividades de peleas de MMA, entrenamiento de boxeo, lucha grecorromana y defensa personal.',
      };
      setMessages((prev) => [...prev, kukulkanReply]);
      return;
    }

    if (trimmed === 'MMA & Box Kukulkan details') {
      const kukulkanReplyEn: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: 'At **MMA and Box · Kukulkan Club** we train on Sundays from 1:00 pm to 4:00 pm, in addition to weekday sessions. We focus on MMA fight activities, boxing training, Greco-Roman wrestling, and self-defense.',
      };
      setMessages((prev) => [...prev, kukulkanReplyEn]);
      return;
    }

    if (trimmed === '¿Cómo me uno al grupo?') {
      const joinReplyEs: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: '¡Qué gusto que quieras sumarte a Los Compas De Hierro GDL! Puedes asistir a nuestras sesiones de los domingos en Bosque Los Colomos (de 10:00 am a 1:00 pm) o integrarte a las prácticas de MMA y Box en Club Kukulkan (domingos de 1:00 pm a 4:00 pm).\n\nPara confirmar tu asistencia y conocer el punto exacto de reunión, contáctanos usando la pestaña "WhatsApp" o el botón "Enviar esto por WhatsApp" aquí mismo en este panel de chat. Puedes enviarnos un mensaje como este:\n*“¡Hola! Me gustaría unirme a los entrenamientos de Los Compas De Hierro GDL, ¿me podrían compartir los detalles para asistir?”*',
      };
      setMessages((prev) => [...prev, joinReplyEs]);
      return;
    }

    if (trimmed === 'How do I join the club?') {
      const joinReplyEn: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: 'Great to have you join Los Compas De Hierro GDL! You can attend our Sunday sessions at Bosque Los Colomos (10:00 am to 1:00 pm) or join our MMA and Box training at Club Kukulkan (Sundays 1:00 pm to 4:00 pm).\n\nTo confirm your attendance and get the exact meeting point, contact us using the "WhatsApp" tab or the "Send this via WhatsApp" button right here in this chat panel. You can send us a message like this:\n*“Hi! I would like to join Los Compas De Hierro GDL training sessions, could you share the details to attend?”*',
      };
      setMessages((prev) => [...prev, joinReplyEn]);
      return;
    }

    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historyPayload,
          language,
          activePage,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        throw new Error(
          data.error ||
            (isEs
              ? 'No se pudo obtener respuesta del asistente.'
              : 'Unable to get a response from the assistant.')
        );
      }

      const botMsg: ChatMessage = {
        id: `model-${Date.now()}`,
        role: 'model',
        text: data.reply,
      };
      setMessages((prev) => [...prev, botMsg]);
    } catch (err) {
      const errMsg =
        err instanceof Error
          ? err.message
          : isEs
          ? 'Error de conexión con el asistente.'
          : 'Connection error with the assistant.';
      setChatError(errMsg);
    } finally {
      setIsSending(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessageToBot();
  };

  const handlePrepareWhatsAppFromText = (text: string) => {
    setWaMessage(text.replace(/\*\*(.+?)\*\*/g, '$1').replace(/\*([^*]+)\*/g, '$1'));
    setActiveTab('whatsapp');
  };

  const handleCopyWaMessage = async () => {
    if (!waMessage.trim()) return;
    try {
      await navigator.clipboard.writeText(waMessage.trim());
      setCopiedWa(true);
      setTimeout(() => setCopiedWa(false), 2000);
    } catch {
      // ignore
    }
  };

  const handleSaveDefaultClubPhone = () => {
    if (!isAuthorizedUser) return;
    saveClubPhone(waPhone);
    setClubDefaultPhone(waPhone.trim());
    setSavedDefaultPhoneNotice(true);
    setTimeout(() => setSavedDefaultPhoneNotice(false), 2200);
  };

  const handleResetChat = () => {
    setMessages([{ id: 'welcome', role: 'model', text: initialGreeting }]);
    setChatError(null);
  };

  const quickPrompts = isEs
    ? [
        'Horarios Bosque Los Colomos',
        'Info MMA y Box Club Kukulkan',
        '¿Cómo me uno al grupo?',
      ]
    : [
        'Bosque Colomos schedule',
        'MMA & Box Kukulkan details',
        'How do I join the club?',
      ];

  const whatsappHref = buildWhatsAppUrl(waPhone, waMessage);

  return (
    <div className="fixed right-3 sm:right-5 bottom-2 sm:bottom-2.5 z-40 flex flex-col items-end">
      {/* Expanded Right-Side Chatbot & WhatsApp Panel */}
      {isOpen && (
        <aside
          id="right-chatbot-panel"
          aria-label={isEs ? 'Asistente y WhatsApp' : 'Assistant & WhatsApp'}
          className="mb-3 w-[calc(100vw-1.5rem)] sm:w-[390px] h-[520px] max-h-[calc(100vh-6.5rem)] rounded-2xl bg-[#0c1014] border border-[#e5b83b]/60 shadow-[0_20px_60px_rgba(0,0,0,0.9)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-[#0f1419] border-b border-[#232d34] flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#e5b83b]/15 border border-[#e5b83b]/50 text-[#e5b83b] flex items-center justify-center flex-shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="font-display-tactical text-sm font-bold text-white uppercase tracking-wide truncate">
                  {isEs ? 'Asistente Compas GDL' : 'Compas GDL Assistant'}
                </h3>
                <p className="text-[11px] font-mono-tactical text-gray-400 truncate">
                  {isEs ? 'Ayuda y mensajes WhatsApp' : 'Support & WhatsApp messaging'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {activeTab === 'chat' && (
                <button
                  type="button"
                  onClick={handleResetChat}
                  title={isEs ? 'Reiniciar conversación' : 'Reset chat'}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-[#e5b83b] hover:bg-[#182028] transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                id="btn-close-chatbot"
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={isEs ? 'Cerrar asistente' : 'Close assistant'}
                className="p-1.5 rounded-lg text-gray-400 hover:text-white hover:bg-[#182028] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Mode Tabs: Chat Bot | WhatsApp */}
          <div className="grid grid-cols-2 gap-1 p-1.5 bg-[#090c0f] border-b border-[#1d252c]">
            <button
              id="tab-chatbot-assistant"
              type="button"
              onClick={() => setActiveTab('chat')}
              className={`py-2 px-3 rounded-xl text-xs font-mono-tactical font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'chat'
                  ? 'bg-[#e5b83b] text-black shadow-sm'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>{isEs ? 'Chat Ayuda' : 'Help Chat'}</span>
            </button>
            <button
              id="tab-chatbot-whatsapp"
              type="button"
              onClick={() => setActiveTab('whatsapp')}
              className={`py-2 px-3 rounded-xl text-xs font-mono-tactical font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                activeTab === 'whatsapp'
                  ? 'bg-[#25D366] text-black shadow-sm'
                  : 'text-gray-400 hover:text-[#25D366]'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>
          </div>

          {/* Tab 1: AI Chatbot */}
          {activeTab === 'chat' ? (
            <>
              <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#0b0e11]">
                {messages.map((msg) => {
                  const isUser = msg.role === 'user';
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                          isUser
                            ? 'bg-[#e5b83b] text-black font-medium rounded-br-sm'
                            : 'bg-[#131920] text-gray-200 border border-[#232d34] rounded-bl-sm'
                        }`}
                      >
                        {renderFormattedMessage(msg.text, isUser)}
                      </div>

                      {!isUser && msg.id !== 'welcome' && (
                        <button
                          type="button"
                          onClick={() => handlePrepareWhatsAppFromText(msg.text)}
                          className="mt-1 inline-flex items-center gap-1 text-[11px] font-mono-tactical text-[#25D366] hover:underline cursor-pointer"
                        >
                          <Phone className="w-3 h-3" />
                          <span>
                            {isEs
                              ? 'Enviar esto por WhatsApp'
                              : 'Send this via WhatsApp'}
                          </span>
                        </button>
                      )}
                    </div>
                  );
                })}

                {isSending && (
                  <div className="flex items-start">
                    <div className="bg-[#131920] border border-[#232d34] rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs font-mono-tactical text-gray-400">
                      {isEs ? 'Escribiendo respuesta...' : 'Typing reply...'}
                    </div>
                  </div>
                )}

                {chatError && (
                  <div className="rounded-xl bg-red-950/50 border border-red-500/40 px-3 py-2 text-xs text-red-200">
                    {chatError}
                  </div>
                )}

                {/* Quick suggested prompts when only greeting is shown */}
                {messages.length <= 1 && (
                  <div className="pt-2 space-y-1.5">
                    <p className="text-[11px] font-mono-tactical uppercase tracking-wider text-gray-500">
                      {isEs ? 'Preguntas frecuentes' : 'Quick questions'}
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {quickPrompts.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => sendMessageToBot(q)}
                          className="text-left text-xs px-3 py-1.5 rounded-lg bg-[#131920] hover:bg-[#1c252f] text-gray-300 hover:text-[#e5b83b] border border-[#232d34] transition-colors cursor-pointer"
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div ref={scrollEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form
                onSubmit={handleFormSubmit}
                className="p-3 bg-[#0f1419] border-t border-[#232d34] flex items-center gap-2"
              >
                <input
                  id="chatbot-message-input"
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Escribe tu pregunta aquí...'
                      : 'Ask a question here...'
                  }
                  disabled={isSending}
                  className="flex-1 bg-[#0b0e11] border border-[#26313a] focus:border-[#e5b83b] focus:outline-none text-sm text-gray-100 px-3.5 py-2.5 rounded-xl placeholder:text-gray-500"
                />
                <button
                  id="chatbot-send-btn"
                  type="submit"
                  disabled={isSending || !inputText.trim()}
                  aria-label={isEs ? 'Enviar mensaje' : 'Send message'}
                  className="p-2.5 rounded-xl bg-[#e5b83b] hover:bg-[#f3c64c] disabled:opacity-40 text-black transition-all cursor-pointer flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          ) : (
            /* Tab 2: WhatsApp Message Sender */
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#0b0e11]">
              <div className="rounded-xl bg-[#101914] border border-[#25D366]/35 p-3.5 space-y-1">
                <div className="flex items-center gap-2 text-xs font-mono-tactical font-bold uppercase text-[#25D366]">
                  <Phone className="w-4 h-4" />
                  <span>
                    {isEs ? 'Enviar Mensaje por WhatsApp' : 'Send WhatsApp Message'}
                  </span>
                </div>
                <p className="text-xs text-gray-300 leading-relaxed">
                  {isEs
                    ? 'Escribe tu mensaje y presiona Enviar en WhatsApp. Si dejas el número vacío, podrás elegir el contacto directamente en WhatsApp.'
                    : 'Write your message and tap Send on WhatsApp. Leave the phone field empty to pick a contact directly inside WhatsApp.'}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="whatsapp-phone-input"
                    className="text-xs font-mono-tactical font-bold uppercase text-gray-300"
                  >
                    {isEs
                      ? 'Número WhatsApp (Opcional)'
                      : 'WhatsApp Number (Optional)'}
                  </label>
                  {isAuthorizedUser && (
                    <button
                      type="button"
                      onClick={handleSaveDefaultClubPhone}
                      className="text-[10px] font-mono-tactical text-[#e5b83b] hover:underline cursor-pointer"
                    >
                      {savedDefaultPhoneNotice
                        ? isEs
                          ? 'Número guardado'
                          : 'Saved as default'
                        : isEs
                        ? 'Guardar como predeterminado'
                        : 'Save as club default'}
                    </button>
                  )}
                </div>
                <input
                  id="whatsapp-phone-input"
                  type="tel"
                  value={waPhone}
                  onChange={(e) => setWaPhone(e.target.value)}
                  placeholder={
                    clubDefaultPhone ||
                    (isEs ? 'Ej. +52 33 1234 5678' : 'e.g. +52 33 1234 5678')
                  }
                  className="w-full bg-[#12171d] border border-[#26313a] focus:border-[#25D366] focus:outline-none text-sm text-gray-100 px-3.5 py-2.5 rounded-xl font-mono-tactical tabular-nums placeholder:text-gray-500"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="whatsapp-message-input"
                    className="text-xs font-mono-tactical font-bold uppercase text-gray-300"
                  >
                    {isEs ? 'Mensaje' : 'Message'}
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const lastUser = [...messages]
                        .reverse()
                        .find((m) => m.role === 'user');
                      if (lastUser) {
                        setWaMessage(lastUser.text);
                      }
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-mono-tactical text-[#e5b83b] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3 h-3" />
                    <span>
                      {isEs ? 'Usar última consulta' : 'Use last chat note'}
                    </span>
                  </button>
                </div>
                <textarea
                  id="whatsapp-message-input"
                  rows={5}
                  value={waMessage}
                  onChange={(e) => setWaMessage(e.target.value)}
                  placeholder={
                    isEs
                      ? 'Escribe el mensaje que deseas enviar por WhatsApp...'
                      : 'Type the message you want to send on WhatsApp...'
                  }
                  className="w-full bg-[#12171d] border border-[#26313a] focus:border-[#25D366] focus:outline-none text-sm text-gray-100 px-3.5 py-2.5 rounded-xl resize-none placeholder:text-gray-500"
                />
              </div>

              <div className="flex flex-col gap-2 pt-1">
                <a
                  id="btn-send-whatsapp"
                  href={waMessage.trim() ? whatsappHref : undefined}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!waMessage.trim()}
                  onClick={(e) => {
                    if (!waMessage.trim()) e.preventDefault();
                  }}
                  className={`w-full py-3 px-4 rounded-xl font-mono-tactical font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                    waMessage.trim()
                      ? 'bg-[#25D366] hover:bg-[#2ee574] text-black shadow-[0_0_20px_rgba(37,211,102,0.28)] cursor-pointer'
                      : 'bg-[#1a2228] text-gray-500 cursor-not-allowed'
                  }`}
                >
                  <Phone className="w-4 h-4" />
                  <span>
                    {isEs ? 'Enviar por WhatsApp' : 'Send on WhatsApp'}
                  </span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                <button
                  type="button"
                  onClick={handleCopyWaMessage}
                  disabled={!waMessage.trim()}
                  className="w-full py-2.5 px-4 rounded-xl bg-[#131920] hover:bg-[#1a222b] border border-[#26313a] text-gray-300 hover:text-white text-xs font-mono-tactical font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40"
                >
                  {copiedWa ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>{isEs ? 'Mensaje Copiado' : 'Message Copied'}</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>{isEs ? 'Copiar Mensaje' : 'Copy Message'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </aside>
      )}

      {/* Docked Right-Side Unified Trigger Button */}
      <button
        id="btn-toggle-chatbot"
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
        aria-label={
          isOpen
            ? isEs
              ? 'Cerrar asistente'
              : 'Close assistant'
            : isEs
              ? 'Abrir asistente y WhatsApp'
              : 'Open assistant and WhatsApp'
        }
        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-full bg-[#e5b83b] hover:bg-[#f3c64c] text-black shadow-[0_10px_28px_rgba(229,184,59,0.38)] font-mono-tactical font-bold text-xs uppercase tracking-wider transition-all cursor-pointer whitespace-nowrap shrink-0"
      >
        {isOpen ? (
          <>
            <X className="w-4 h-4 stroke-[2.5]" />
            <span>{isEs ? 'Cerrar' : 'Close'}</span>
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5">
              <MessageSquare className="w-4 h-4 stroke-[2.5]" />
              <span className="w-5 h-5 rounded-full bg-[#0f1713] text-[#25D366] flex items-center justify-center">
                <Phone className="w-3 h-3 stroke-[2.5]" />
              </span>
            </span>
            <span>{isEs ? 'Asistente · WhatsApp' : 'Assistant · WhatsApp'}</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </>
        )}
      </button>
    </div>
  );
};
