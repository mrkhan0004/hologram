import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Zap } from 'lucide-react';

interface Suggestion {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
}

interface SmartSuggestionsProps {
  suggestions: Suggestion[];
  onAction: (id: string) => void;
}

export const SmartSuggestions: React.FC<SmartSuggestionsProps> = ({
  suggestions,
  onAction
}) => {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 px-1">
        <Zap className="w-4 h-4 text-elsa-400" />
        <span className="text-xs font-bold text-white/40 uppercase tracking-widest">
          Proactive Actions
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {suggestions.map((suggestion, index) => (
          <motion.button
            key={suggestion.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => onAction(suggestion.id)}
            className="group relative p-4 rounded-2xl bg-white/5 border border-white/10 text-left transition-all hover:bg-white/10 hover:border-white/20 hover:shadow-lg hover:shadow-elsa-500/10"
          >
            <div className="flex items-start justify-between mb-2">
              <div className="p-2 rounded-lg bg-white/5 text-white/60 group-hover:text-elsa-400 group-hover:bg-elsa-500/10 transition-colors">
                {suggestion.icon}
              </div>
              <ArrowRight className="w-4 h-4 text-white/0 group-hover:text-white/40 group-hover:translate-x-1 transition-all" />
            </div>
            <div className="font-semibold text-sm text-white mb-1">
              {suggestion.label}
            </div>
            <div className="text-xs text-white/40 leading-relaxed">
              {suggestion.description}
            </div>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
