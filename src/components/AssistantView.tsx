import { useEffect, useRef, useState } from 'react';
import { AlertCircle, BookOpen, Bot, ListChecks, Loader2, RotateCcw, Send, Timer } from 'lucide-react';
import type { CampusState, ChatMessage } from '../types';

type AssistantMode = 'general' | 'summary' | 'quiz' | 'plan';

const MODES: { id: AssistantMode; label: string; icon: typeof Bot }[] = [
  { id: 'general', label: 'Ask Tutor', icon: Bot },
  { id: 'summary', label: 'Summarize Notes', icon: BookOpen },
  { id: 'quiz', label: 'Quiz / Flashcards', icon: ListChecks },
  { id: 'plan', label: 'Study Plan', icon: Timer },
];

const STARTERS: { mode: AssistantMode; label: string; prompt: string }[] = [
  {
    mode: 'summary',
    label: 'Summarize deadlock conditions',
    prompt:
      'Summarize the 4 Coffman conditions for OS deadlocks and briefly explain how Banker’s Algorithm prevents unsafe states.',
  },
  {
    mode: 'quiz',
    label: 'Quiz me on TCP congestion',
    prompt:
      'Generate 4 quick flashcards comparing TCP Slow Start, Congestion Avoidance, Fast Retransmit, and Tahoe vs Reno.',
  },
  {
    mode: 'plan',
    label: '2-hour DBMS exam sprint',
    prompt:
      'Build a focused 2-hour Pomodoro study plan to revise B+ Trees, Normalization up to BCNF, and ACID isolation levels.',
  },
];

interface AssistantViewProps {
  state: CampusState;
  onAppendMessage: (msg: ChatMessage) => void;
  onClearChat: () => void;
}

export function AssistantView({ state, onAppendMessage, onClearChat }: AssistantViewProps) {
  const [mode, setMode] = useState<AssistantMode>('general');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [state.chatMessages, loading]);

  const sendMessage = async (promptText: string, overrideMode?: AssistantMode) => {
    const clean = promptText.trim();
    if (!clean || loading) return;
    const chosenMode = overrideMode || mode;
    const nowTime = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const userMsg: ChatMessage = {
      id: `msg-u-${Date.now()}`,
      role: 'user',
      content: clean,
      timestamp: nowTime,
      mode: chosenMode,
    };
    onAppendMessage(userMsg);
    setInput('');
    setLoading(true);

    try {
      const historyPayload = state.chatMessages
        .filter((m) => !m.isError)
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));

      const response = await fetch('/api/ai/study-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: clean,
          mode: chosenMode,
          history: historyPayload,
        }),
      });

      const data = (await response.json()) as { reply?: string; error?: string };

      if (!response.ok || !data.reply) {
        onAppendMessage({
          id: `msg-e-${Date.now()}`,
          role: 'assistant',
          content:
            data.error ||
            'Could not reach the study assistant right now. Please try again in a moment.',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          mode: chosenMode,
          isError: true,
        });
      } else {
        onAppendMessage({
          id: `msg-a-${Date.now()}`,
          role: 'assistant',
          content: data.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          mode: chosenMode,
        });
      }
    } catch {
      onAppendMessage({
        id: `msg-e-${Date.now()}`,
        role: 'assistant',
        content: 'Network error while connecting to the study assistant server. Please retry.',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        mode: chosenMode,
        isError: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <div className="flex flex-col h-[calc(100vh-8.5rem)] md:h-[calc(100vh-7rem)] min-h-[520px] rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0F172A] overflow-hidden">
      {/* Top mode bar */}
      <div className="px-4 sm:px-6 py-3.5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 overflow-x-auto max-w-full">
          {MODES.map((m) => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setMode(m.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  mode === m.id
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {m.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClearChat}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Chat
        </button>
      </div>

      {/* Chat message area */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 space-y-4">
        {state.chatMessages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  isUser
                    ? 'bg-indigo-600 text-white'
                    : msg.isError
                      ? 'border border-red-200 dark:border-red-900/60 bg-red-50/70 dark:bg-red-950/30 text-red-800 dark:text-red-200'
                      : 'bg-slate-100 dark:bg-slate-800/80 text-slate-800 dark:text-slate-100'
                }`}
              >
                {msg.isError && (
                  <div className="flex items-center gap-1.5 text-xs font-semibold mb-1 text-red-600 dark:text-red-400">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Connection issue
                  </div>
                )}
                {msg.content}
              </div>
              <span className="mt-1 px-1 text-[11px] font-mono tabular-nums text-slate-400">
                {isUser ? 'You' : 'Gemini Tutor'} · {msg.timestamp}
              </span>
            </div>
          );
        })}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 px-1">
            <Loader2 className="w-4 h-4 animate-spin text-indigo-600 dark:text-indigo-400" />
            Drafting your response...
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Starter prompts */}
      {state.chatMessages.length <= 2 && (
        <div className="px-4 sm:px-6 pb-3 flex flex-wrap gap-2 shrink-0">
          {STARTERS.map((s) => (
            <button
              key={s.label}
              type="button"
              onClick={() => {
                setMode(s.mode);
                void sendMessage(s.prompt, s.mode);
              }}
              className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 hover:bg-slate-100 dark:hover:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors cursor-pointer"
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-3 sm:p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50 flex items-end gap-2 shrink-0"
      >
        <textarea
          rows={2}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              void sendMessage(input);
            }
          }}
          placeholder="Paste lecture notes, a tricky concept, or ask for a quiz or study plan..."
          className="flex-1 resize-none px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/40"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          aria-label="Send message"
          className="inline-flex items-center justify-center gap-1.5 h-11 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors cursor-pointer shrink-0"
        >
          <Send className="w-4 h-4" />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  );
}
