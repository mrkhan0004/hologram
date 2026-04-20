import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, MicOff, Sparkles } from 'lucide-react';
import { GlassCard } from '../UI/GlassCard';
import { Tooltip } from '../UI/Tooltip';
import { elsaWS } from '../../services/websocket';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

export const ChatInput: React.FC = () => {
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    console.log('Sending message:', input);
    // In a real implementation, this would call elsaWS.sendMessage(input)
    setInput('');

    // Simulate typing state
    setIsTyping(true);
    setTimeout(() => setIsTyping(false), 2000);
  };

  return (
    <div className="w-full max-w-2xl mx-auto">
      <GlassCard className="p-2">
        <form onSubmit={handleSend} className="relative flex items-center gap-2">
          <button
            type="button"
            className="p-3 text-white/50 hover:text-white/80 transition-colors"
            title="Voice Input"
          >
            <Mic size={20} />
          </button>

          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask ELSA anything..."
            className="flex-1 bg-transparent border-none focus:ring-0 text-white placeholder:text-white/30 py-3"
          />

          <AnimatePresence mode="wait">
            {isTyping ? (
              <motion.div
                key="typing"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="px-3"
              >
                <div className="flex gap-1">
                  <span className="w-1.5 h-1.5 bg-elsa-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                  <span className="w-1.5 h-1.5 bg-elsa-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                  <span className="w-1.5 h-1.5 bg-elsa-500 rounded-full animate-bounce"></span>
                </div>
              </motion.div>
            ) : (
              <motion.button
                key="send"
                type="submit"
                disabled={!input.trim()}
                className={`p-3 rounded-xl transition-all ${
                  input.trim()
                    ? 'bg-elsa-500 text-white shadow-lg shadow-elsa-500/20'
                    : 'text-white/30 cursor-not-allowed'
                }`}
              >
                <Send size={20} />
              </motion.button>
            )}
          </AnimatePresence>
        </form>
      </GlassCard>
      <div className="mt-2 flex justify-center gap-4">
        <div className="flex items-center gap-1.5 text-[10px] text-white/30">
          <Sparkles size={12} />
          <span>Powered by Llama-3 & Hallo</span>
        </div>
      </div>
    </GlassCard>
  );
};
