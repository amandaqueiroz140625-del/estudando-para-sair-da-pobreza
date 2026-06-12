/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Sparkles, Send, Award, Flame, BookOpen, Clock, CheckCircle, 
  BookMarked, HelpCircle, AlertCircle, RefreshCw 
} from 'lucide-react';
import { Subject, ChatMessage } from '../types';

interface DashboardTabProps {
  subjects: Subject[];
  streakDays: number;
  userName: string;
  onNavigateToTab: (tab: 'dashboard' | 'schedule' | 'study' | 'profile') => void;
}

export default function DashboardTab({ subjects, streakDays, userName, onNavigateToTab }: DashboardTabProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: `Olá, **${userName}**! Sou o seu assistente **EduFlow AI**. 🌟

Como posso apoiar seus estudos hoje? Posso ajudar com:
- Dicas de memorização ativa e técnica Pomodoro ⏱️
- Resumir dúvidas de matemática ou tópicos de física 🧠
- Sugerir um plano de revisão quinzenal`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll inside the chat widget
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputVal.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: Math.random().toString(),
      sender: 'user',
      text: inputVal,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setInputVal('');
    setLoading(true);

    try {
      const activeSubjectText = subjects.length > 0 
        ? subjects.map(s => `${s.name} (${s.completion}% concluído)`).join(', ') 
        : 'Nenhuma matéria cadastrada';

      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMsg].slice(-10), // send last 10 messages for context
          contextSubject: activeSubjectText
        })
      });

      const data = await response.json();
      
      if (response.ok) {
        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          sender: 'ai',
          text: data.text,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }]);
      } else {
        throw new Error(data.error || 'Erro inesperado da IA');
      }
    } catch (err: any) {
      console.error(err);
      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        sender: 'ai',
        text: `⚠️ **Oops!** Não foi possível consultar o EduFlow AI agora. 

*Por favor configure sua chave GEMINI_API_KEY no painel de Secrets ou certifique-se de que o servidor está rodando.*`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }]);
    } finally {
      setLoading(false);
    }
  };

  const selectQuickQuestion = (question: string) => {
    setInputVal(question);
  };

  // Calculate stats
  const totalSubjects = subjects.length;
  const avgCompletion = totalSubjects > 0 
    ? Math.round(subjects.reduce((acc, s) => acc + s.completion, 0) / totalSubjects) 
    : 0;

  // Mock static achievements
  const achievements = [
    { id: '1', title: 'Primeiro Passo', desc: 'Adicionou sua primeira disciplina estudantil', unlocked: totalSubjects > 0, score: 50 },
    { id: '2', title: 'Calculadora Pronta', desc: 'Obteve progresso em Matemática', unlocked: subjects.some(s => s.name === 'Mathematics' && s.completion > 10) || subjects.some(s => s.name.toLowerCase().includes('mat') && s.completion > 0), score: 100 },
    { id: '3', title: 'Considência Absoluta', desc: 'Manteve uma sequência de estudos de 3 dias', unlocked: streakDays >= 3, score: 150 },
    { id: '4', title: 'Mestre da Revisão', desc: 'Atingiu mais de 90% em qualquer caderno de teoria', unlocked: subjects.some(s => s.completion >= 90), score: 200 }
  ];

  return (
    <div className="space-y-6 pb-12 animate-fade-in">
      {/* Overview Welcoming Section */}
      <div className="bg-gradient-to-tr from-indigo-950/40 via-surface-container/60 to-surface-container/10 p-6 rounded-2xl border border-white/5 relative overflow-hidden backdrop-blur-xl">
        <div className="absolute right-0 top-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold tracking-widest text-indigo-400 uppercase">Espaço de Aprendizado</span>
            <h2 className="text-2xl font-bold text-white mt-1">Bem-vindo(a) de volta, {userName}!</h2>
            <p className="text-sm text-slate-400 mt-1">Você está progredindo bem rumo às suas metas acadêmicas.</p>
          </div>
          
          <div className="flex gap-3">
            <div className="flex items-center gap-2 bg-amber-500/10 border border-amber-500/20 px-4 py-2 rounded-xl text-amber-400">
              <Flame className="w-5 h-5 fill-amber-500" />
              <div className="text-left">
                <div className="text-xs text-amber-500/70 font-semibold leading-3">Sequência</div>
                <div className="font-bold text-sm leading-4">{streakDays} Dias Seguidos</div>
              </div>
            </div>
            
            <button 
              onClick={() => onNavigateToTab('study')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 transition active:scale-95 text-white font-semibold text-sm rounded-xl flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              Estudar Agora
            </button>
          </div>
        </div>
      </div>

      {/* Numerical Metrics Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-surface-container p-4 rounded-xl border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-indigo-500/10 rounded-lg text-indigo-400">
            <BookMarked className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Matérias</p>
            <p className="text-xl font-bold text-white">{totalSubjects}</p>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-surface-container p-4 rounded-xl border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-emerald-500/10 rounded-lg text-emerald-400">
            <CheckCircle className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Média Geral</p>
            <p className="text-xl font-bold text-white">{avgCompletion}%</p>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-surface-container p-4 rounded-xl border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-cyan-500/10 rounded-lg text-cyan-400">
            <Clock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Meta Diária</p>
            <p className="text-xl font-bold text-white">45 / 60 min</p>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-surface-container p-4 rounded-xl border border-white/5 flex items-center gap-4">
          <div className="p-3 bg-rose-500/10 rounded-lg text-rose-400">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <p className="text-xs text-slate-400 font-semibold uppercase tracking-wider">EduFlow AI</p>
            <p className="text-xl font-bold text-white">Pronto(a)</p>
          </div>
        </div>
      </div>

      {/* Main Grid Content */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Stats & Achievements (7 columns) */}
        <div className="lg:col-span-7 space-y-6">
          
          {/* Radial/Bar Visual Chart */}
          <div className="bg-surface-container p-6 rounded-2xl border border-white/5">
            <h3 className="text-base font-semibold text-white mb-4">Progresso Geral das Cargas Horárias</h3>
            
            {totalSubjects === 0 ? (
              <div className="text-center py-8 text-slate-500">
                <BookOpen className="w-10 h-10 mx-auto opacity-30 mb-2" />
                <p className="text-sm">Nenhuma matéria para gerar relatório de progresso.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {subjects.slice(0, 4).map(sub => {
                  const barColorClass = 
                    sub.color === 'indigo' ? 'bg-indigo-500' :
                    sub.color === 'emerald' ? 'bg-emerald-500' :
                    sub.color === 'cyan' ? 'bg-cyan-500' :
                    sub.color === 'rose' ? 'bg-rose-500' :
                    sub.color === 'amber' ? 'bg-amber-500' :
                    'bg-violet-500';
                  
                  return (
                    <div key={sub.id} className="space-y-1">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-300 font-medium">{sub.name} — <span className="text-slate-500">{sub.topic}</span></span>
                        <span className="text-white font-semibold">{sub.completion}%</span>
                      </div>
                      <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                        <div 
                          className={`h-full ${barColorClass} rounded-full transition-all duration-1000`}
                          style={{ width: `${sub.completion}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
                {totalSubjects > 4 && (
                  <button 
                    onClick={() => onNavigateToTab('study')}
                    className="text-xs text-indigo-400 font-semibold hover:underline block pt-2"
                  >
                    Ver todas as {totalSubjects} disciplinas →
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Gamified Achievements Box */}
          <div className="bg-surface-container p-6 rounded-2xl border border-white/5">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-base font-semibold text-white flex items-center gap-2">
                <Award className="w-5 h-5 text-indigo-400" />
                Conquistas e Selos (XP)
              </h3>
              <span className="text-xs text-indigo-400 font-bold bg-indigo-500/10 px-2.5 py-1 rounded-full">
                {achievements.filter(a => a.unlocked).reduce((acc, current) => acc + current.score, 0)} XP Total
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {achievements.map(ach => (
                <div 
                  key={ach.id} 
                  className={`p-3 rounded-xl border transition flex items-start gap-3 ${
                    ach.unlocked 
                      ? 'bg-indigo-950/15 border-indigo-500/20' 
                      : 'bg-white/2 border-white/5 opacity-50'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${ach.unlocked ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-500/10 text-slate-500'}`}>
                    <Award className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-white leading-tight">{ach.title}</h4>
                    <p className="text-xs text-slate-400 mt-1 leading-snug">{ach.desc}</p>
                    {ach.unlocked ? (
                      <span className="inline-block text-[10px] uppercase tracking-wider font-bold text-indigo-400 mt-2 bg-indigo-500/10 px-1.5 py-0.5 rounded">
                        +{ach.score} XP
                      </span>
                    ) : (
                      <span className="inline-block text-[10px] uppercase tracking-wider font-bold text-slate-400 mt-2 bg-white/5 px-1.5 py-0.5 rounded">
                        Bloqueado
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: AI Tutor Chat box (5 columns) */}
        <div className="lg:col-span-5">
          <div className="bg-surface-container rounded-2xl border border-white/5 flex flex-col h-[480px] overflow-hidden relative">
            
            {/* AI Banner Top */}
            <div className="p-4 bg-gradient-to-r from-indigo-950 to-indigo-900 border-b border-white/5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white relative">
                  <Sparkles className="w-4 h-4 fill-white" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-indigo-950"></span>
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white leading-none">EduFlow AI Tutor</h3>
                  <span className="text-[10px] text-slate-300 font-medium">Equipe de Suporte e Explicações</span>
                </div>
              </div>
              <span className="text-xs text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded-full font-bold">Online</span>
            </div>

            {/* Chat message flow container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 scroll-smooth">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`p-3 max-w-[85%] rounded-2xl text-xs space-y-1 ${
                    msg.sender === 'user'
                      ? 'bg-indigo-600 text-white rounded-tr-none'
                      : 'bg-white/5 text-slate-200 border border-white/5 rounded-tl-none whitespace-pre-wrap'
                  }`}>
                    <p className="leading-relaxed">{msg.text}</p>
                    <p className="text-[9px] text-slate-400 text-right font-medium">{msg.timestamp}</p>
                  </div>
                </div>
              ))}
              {loading && (
                <div className="flex justify-start">
                  <div className="bg-white/5 text-slate-200 border border-white/5 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-2">
                    <RefreshCw className="w-3.5 h-3.5 text-indigo-400 animate-spin" />
                    <span className="text-xs text-slate-400">EduFlow AI está formulando resposta...</span>
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Suggestions Quick Buttons */}
            <div className="p-2 border-t border-white/5 bg-white/2 overflow-x-auto flex gap-1.5 whitespace-nowrap scrollbar-none">
              <button 
                onClick={() => selectQuickQuestion('Qual o melhor método para estudar Matemática?')}
                className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2.5 py-1.5 rounded-lg border border-white/5 transition"
              >
                📐 Melhor método de Matemática
              </button>
              <button 
                onClick={() => selectQuickQuestion('Me explique resumidamente o que é a Teoria da Relatividade')}
                className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2.5 py-1.5 rounded-lg border border-white/5 transition"
              >
                ⚛️ Teoria da Relatividade
              </button>
              <button 
                onClick={() => selectQuickQuestion('Dicas para combater a procrastinação')}
                className="text-[10px] bg-white/5 hover:bg-white/10 text-slate-300 px-2.5 py-1.5 rounded-lg border border-white/5 transition"
              >
                ⏱️ Dicas anti-procrastinação
              </button>
            </div>

            {/* Message input section */}
            <form onSubmit={handleSendMessage} className="p-3 bg-surface border-t border-white/5 flex gap-2">
              <input 
                type="text"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                placeholder="Pergunte qualquer dúvida ao seu tutor AI..."
                className="flex-1 bg-white/5 border border-white/5 outline-none rounded-xl text-xs px-3 text-white placeholder-slate-500 focus:border-indigo-500/50 transition focus:bg-indigo-950/10"
              />
              <button 
                type="submit" 
                disabled={loading || !inputVal.trim()}
                className="p-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-xl text-white transition active:scale-95"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>

      </div>
    </div>
  );
}
