import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Sparkles, TrendingUp, Brain, Scale } from 'lucide-react';
import { useStore } from '../store';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const aiResponses = {
  coach: [
    "Based on your activity patterns, I recommend scheduling your most challenging tasks for when you have the most energy - typically 2-3 hours after waking up.",
    "Your health data shows you're meeting 80% of your daily goals. Consider adding a 10-minute stretching routine to improve your morning energy levels.",
    "I notice your reminder completion rate drops on Fridays. Consider breaking larger tasks into smaller chunks or scheduling lighter work.",
  ],
  insights: [
    "You've spent an average of $450 on subscriptions monthly. Reviewing your usage could save you up to $120/month.",
    "Your car maintenance costs have been consistent. Consider setting up a dedicated savings fund for unexpected repairs.",
    "Your workout consistency peaks in the first half of the week. Align your workout goals with this pattern for better results.",
  ],
};

export function AI() {
  const { tasks, meals, reminders } = useStore();
  const [activeTab, setActiveTab] = useState<'coach' | 'insights' | 'debate'>('coach');
  const [messages, setMessages] = useState<Message[]>([
    { id: '1', role: 'assistant', content: "Hello! I'm your AI Life Assistant. How can I help you today?", timestamp: new Date() }
  ]);
  const [input, setInput] = useState('');
  const [debateTopic, setDebateTopic] = useState('');
  const [debateStarted, setDebateStarted] = useState(false);
  const [debateRound, setDebateRound] = useState(0);
  const [debateArguments, setDebateArguments] = useState<{ agent: string; argument: string }[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!input.trim()) return;
    
    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: input, timestamp: new Date() };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    setTimeout(() => {
      const responses = activeTab === 'coach' ? aiResponses.coach : aiResponses.insights;
      const response = responses[Math.floor(Math.random() * responses.length)];
      const assistantMessage: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: response, timestamp: new Date() };
      setMessages(prev => [...prev, assistantMessage]);
    }, 1000);
  };

  const startDebate = () => {
    if (!debateTopic.trim()) return;
    setDebateStarted(true);
    setDebateRound(1);
    setDebateArguments([
      { agent: 'Agent A (Pro)', argument: `Starting debate on: "${debateTopic}"\n\nAs an advocate, I present the following points in favor...` },
      { agent: 'Agent B (Con)', argument: `I respectfully disagree. Let me present the counterarguments...` },
    ]);
  };

  const nextRound = () => {
    if (debateRound < 3) {
      setDebateRound(r => r + 1);
      setDebateArguments(prev => [...prev,
        { agent: 'Agent A (Pro)', argument: `Round ${debateRound + 1}: Building on my previous points, I argue that...` },
        { agent: 'Agent B (Con)', argument: `Round ${debateRound + 1}: However, considering the broader implications...` },
      ]);
    } else {
      setDebateArguments(prev => [...prev, { agent: 'Verdict', argument: 'After careful analysis of both sides, the evidence suggests a balanced approach that considers the merits of both arguments while acknowledging the valid concerns raised by each agent.' }]);
    }
  };

  const tabs = [
    { id: 'coach', label: 'AI Coach', icon: Bot },
    { id: 'insights', label: 'AI Insights', icon: TrendingUp },
    { id: 'debate', label: 'Debate Arena', icon: Scale },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">AI Assistant</h2>
      </div>

      <div className="flex gap-2">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-medium transition-all ${activeTab === tab.id ? 'gradient-bg text-white' : 'bg-[--bg-secondary]'}`}>
              <Icon size={18} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {activeTab !== 'debate' && (
        <div className="card">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
            <div className="w-10 h-10 rounded-full gradient-bg flex items-center justify-center">
              <Bot className="text-white" size={20} />
            </div>
            <div>
              <h3 className="font-semibold">{activeTab === 'coach' ? 'AI Coach' : 'AI Insights'}</h3>
              <p className="text-xs text-[--text-muted]">Powered by LifeOS AI</p>
            </div>
          </div>

          <div className="h-[400px] overflow-y-auto mb-4 space-y-4">
            {messages.map(msg => (
              <div key={msg.id} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : ''}`}>
                {msg.role === 'assistant' && (
                  <div className="w-8 h-8 rounded-full gradient-bg flex-shrink-0 flex items-center justify-center">
                    <Bot className="text-white" size={14} />
                  </div>
                )}
                <div className={`max-w-[80%] p-4 rounded-2xl ${msg.role === 'user' ? 'gradient-bg text-white' : 'bg-[--bg-tertiary]'}`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="flex gap-2">
            <input type="text" value={input} onChange={e => setInput(e.target.value)} onKeyDown={e => e.key === 'Enter' && sendMessage()}
              placeholder="Ask me anything about your health, productivity, or habits..." className="flex-1" />
            <button onClick={sendMessage} className="btn-primary px-6">
              <Send size={18} />
            </button>
          </div>
        </div>
      )}

      {activeTab === 'debate' && (
        <div className="card">
          <div className="flex items-center gap-3 mb-4 pb-4 border-b border-white/10">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#f59e0b] to-[#ef4444] flex items-center justify-center">
              <Scale className="text-white" size={20} />
            </div>
            <div>
              <h3 className="font-semibold">AI Debate Arena</h3>
              <p className="text-xs text-[--text-muted]">Watch AI agents debate topics</p>
            </div>
          </div>

          {!debateStarted && (
            <div className="text-center py-8">
              <Sparkles className="mx-auto text-[--accent-cyan] mb-4" size={48} />
              <p className="text-[--text-muted] mb-4">Enter a topic for debate between two AI agents</p>
              <input type="text" value={debateTopic} onChange={e => setDebateTopic(e.target.value)}
                placeholder="e.g., Should AI be regulated more strictly?" className="w-full mb-4" />
              <button onClick={startDebate} className="btn-primary mx-auto flex items-center gap-2">
                <Brain size={18} /> Start Debate
              </button>
            </div>
          )}

          {debateStarted && (
            <div className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <span className="badge badge-info">Round {debateRound} of 3</span>
                <button onClick={() => { setDebateStarted(false); setDebateArguments([]); setDebateRound(0); }} className="text-sm text-[--text-muted] hover:text-white">
                  Start New Debate
                </button>
              </div>

              {debateArguments.map((arg, i) => (
                <div key={i} className={`p-4 rounded-xl ${arg.agent === 'Verdict' ? 'gradient-border' : 'bg-[--bg-tertiary]'}`}>
                  <p className={`font-medium mb-2 ${arg.agent === 'Verdict' ? 'gradient-text' : ''}`}>{arg.agent}</p>
                  <p className="text-[--text-secondary] whitespace-pre-wrap">{arg.argument}</p>
                </div>
              ))}

              {debateRound <= 3 && (
                <button onClick={nextRound} className="btn-primary w-full">
                  {debateRound < 3 ? `Next Round (${debateRound + 1}/3)` : 'Final Verdict'}
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* Quick Stats */}
      {activeTab === 'coach' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card text-center">
            <p className="text-2xl font-bold font-mono gradient-text">{tasks.filter(t => t.status === 'done').length}</p>
            <p className="text-sm text-[--text-muted]">Tasks Completed</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold font-mono gradient-text">{reminders.filter(r => r.completed).length}</p>
            <p className="text-sm text-[--text-muted]">Reminders Done</p>
          </div>
          <div className="card text-center">
            <p className="text-2xl font-bold font-mono gradient-text">{Math.round(meals.reduce((s, m) => s + m.calories, 0) / Math.max(1, meals.length))}</p>
            <p className="text-sm text-[--text-muted]">Avg Calories/Meal</p>
          </div>
        </div>
      )}
    </div>
  );
}
