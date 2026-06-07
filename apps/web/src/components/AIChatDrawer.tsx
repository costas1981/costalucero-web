import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Experience, Message } from 'shared';
import { X, Send, Compass, Coffee, ShieldAlert, Check, Bot } from 'lucide-react';

interface AIChatDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  activeExperience?: Experience;
}

export default function AIChatDrawer({ isOpen, onClose, activeExperience }: AIChatDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      if (activeExperience) {
        setMessages([
          {
            id: 'welcome-message',
            sender: 'assistant',
            text: `Hola! Soy Obeth Asistente. Veo que estás descubriendo "${activeExperience.title}" en ${activeExperience.location}. ¿Te gustaría que te cuente más sobre este templo o sobre cómo llegar?`,
            timestamp: new Date()
          }
        ]);
      } else {
        setMessages([
          {
            id: 'welcome-message',
            sender: 'assistant',
            text: 'Hola! Soy Obeth Asistente, tu guía de inteligencia artificial para descubrir Costa Lucero. ¿Qué tipo de pausa o sintonía estás buscando hoy?',
            timestamp: new Date()
          }
        ]);
      }
    }
  }, [isOpen, activeExperience]);

  // Auto-scroll messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;

    const userMsg: Message = {
      id: `msg-${Date.now()}-user`,
      sender: 'user',
      text: inputValue,
      timestamp: new Date()
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue('');
    setIsTyping(true);

    try {
      // Send message history to Express /api/concierge
      const response = await fetch('/api/concierge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activeExperienceId: activeExperience?.id || undefined,
          messages: [...messages, userMsg].map((m) => ({
            sender: m.sender,
            text: m.text
          }))
        })
      });

      const data = await response.json();
      
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-assistant`,
          sender: 'assistant',
          text: data.text,
          timestamp: new Date()
        }
      ]);
    } catch (err) {
      console.error('Error fetching Elena concierge response:', err);
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now()}-err`,
          sender: 'assistant',
          text: 'Obeth Asistente está sintonizando las frecuencias de Costa Lucero... Siento tu conexión íntima no obstante, hablemos con la calma del viento.',
          timestamp: new Date()
        }
      ]);
    }
  };

  const handleSuggestion = (text: string) => {
    setInputValue(text);
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-45 flex items-center justify-center p-4 pointer-events-none">
        
        {/* Backdrop shading (lighter to see the video behind it clearly) */}
        <motion.div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm pointer-events-auto"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* AI drawer / Floating Plaque */}
        <motion.div
          id="ai-concierge-sidebar"
          className="relative w-full max-w-md max-h-[80vh] md:max-h-[580px] bg-[#0D2235]/90 border-2 border-[#D2A454] rounded-2xl backdrop-blur-md shadow-[0_12px_45px_rgba(8,22,36,0.8)] pointer-events-auto flex flex-col z-50 overflow-hidden"
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 26 }}
        >
          {/* Header */}
          <div className="px-5 py-4 border-b border-[#F0F4F2]/10 flex items-center justify-between bg-black/15">
            <div className="flex items-center gap-3">
              {/* Profile icon simulation with customized initial ring */}
              <div className="relative">
                <div className="w-10 h-10 rounded-full border border-[#D2A454] flex items-center justify-center bg-[#081624] text-[#D2A454]">
                  <Bot className="w-5.5 h-5.5" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-400 border border-[#13304A]" />
              </div>

              <div>
                <span className="font-mono text-[8px] tracking-widest text-[#D2A454] block font-light uppercase">AGENTE DE INTELIGENCIA ARTIFICIAL</span>
                <span className="font-serif text-base font-light text-[#F0F4F2]">Obeth Asistente</span>
              </div>
            </div>

            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full border border-[#F0F4F2]/10 bg-[#081624]/50 flex items-center justify-center text-[#F0F4F2] hover:border-[#D2A454] hover:text-[#D2A454] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages block logs */}
          <div
            id="chat-messages-container"
            ref={scrollRef}
            className="flex-grow overflow-y-auto px-5 py-4 space-y-4 scrollbar-none"
          >
            {messages.map((msg) => {
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <span className="font-mono text-[8px] tracking-widest text-[#F0F4F2]/30 uppercase mb-1 px-1">
                    {isUser ? 'Tú' : 'Obeth Asistente'}
                  </span>
                  
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 font-sans text-xs font-light leading-relaxed tracking-wide ${
                      isUser
                        ? 'bg-[#13304A] border border-[#D2A454]/30 text-[#F0F4F2] rounded-tr-none shadow-[0_4px_15px_rgba(210,164,84,0.04)] text-right'
                        : 'bg-[#081624]/85 border border-[#F0F4F2]/5 text-[#F0F4F2]/90 rounded-tl-none shadow-md'
                    }`}
                  >
                    {msg.text}
                  </div>
                </div>
              );
            })}

            {/* Poetic typing notification */}
            {isTyping && (
              <div className="flex flex-col items-start pr-12">
                <span className="font-mono text-[8px] tracking-widest text-[#D2A454]/80 uppercase mb-1 animate-pulse">
                  SINTONIZADOR IA
                </span>
                
                <div className="bg-[#081624]/65 border border-[#D2A454]/10 rounded-xl rounded-tl-none p-3 flex items-center gap-2.5 w-full">
                  <div className="flex gap-1">
                    <span className="w-1.5 h-1.5 bg-[#D2A454] rounded-full animate-[bounce_1.4s_infinite_0.2s]" />
                    <span className="w-1.5 h-1.5 bg-[#D2A454] rounded-full animate-[bounce_1.4s_infinite_0.4s]" />
                    <span className="w-1.5 h-1.5 bg-[#D2A454] rounded-full animate-[bounce_1.4s_infinite_0.6s]" />
                  </div>
                  <span className="font-serif italic text-xs text-[#D2A454]/80">
                    Obeth Asistente está sintonizando con el territorio...
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Quick recommendations chips */}
          <div className="px-5 py-2.5 border-t border-[#F0F4F2]/10 bg-black/10">
            <span className="font-mono text-[8px] tracking-widest text-[#F0F4F2]/45 uppercase block mb-1.5">PREGUNTAS DE SINTONÍA</span>
            <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
              {[
                'Háblame de la Patagonia.',
                'Busco silencio andino.',
                'Experiencia en Oaxaca.',
                '¿Qué es la bioconstrucción abisal?'
              ].map((opt, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSuggestion(opt)}
                  className="flex-shrink-0 px-3 py-1.5 rounded-full border border-[#F0F4F2]/5 bg-[#081624]/50 text-[10px] text-[#F0F4F2]/70 hover:text-[#D2A454] hover:border-[#D2A454]/40 transition-colors cursor-pointer"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          {/* Input control block */}
          <form
            onSubmit={handleSendMessage}
            className="p-4 border-t border-white/10 bg-[#0D2235]"
          >
            <div className="relative flex items-center">
              <input
                type="text"
                placeholder="Pregunta a Obeth Asistente..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="w-full bg-[#13304A]/80 border border-white/10 rounded-full py-3 pl-4 pr-11 text-xs font-sans text-[#F0F4F2] placeholder-[#F0F4F2]/40 focus:border-[#D2A454]/60 focus:outline-none transition-colors"
                disabled={isTyping}
              />
              
              <button
                type="submit"
                disabled={!inputValue.trim() || isTyping}
                className="absolute right-1.5 p-2.5 rounded-full bg-[#D2A454] text-[#081624] hover:shadow-[0_0_10px_rgba(210,164,84,0.3)] transition-all disabled:opacity-30 disabled:hover:shadow-none cursor-pointer"
              >
                <Send className="w-3 h-3" />
              </button>
            </div>
            
            <div className="flex items-center gap-1.5 mt-2.5 justify-center font-mono text-[8px] tracking-wider text-[#F0F4F2]/30">
              <Compass className="w-3 h-3 text-[#D2A454]/60 animate-spin-slow" />
              <span>SINTONIZADOR DE FLUJO ACTIVO</span>
            </div>
          </form>

        </motion.div>
      </div>
    </AnimatePresence>
  );
}
