/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, Calendar, BookOpen, User, Search, Sparkles, 
  HelpCircle, ChevronRight, FileText, AlertCircle, RefreshCw 
} from 'lucide-react';

import { Subject, DocumentFile, CalendarEvent, Profile } from './types';
import DashboardTab from './components/DashboardTab';
import StudyTab from './components/StudyTab';
import SubjectDetail from './components/SubjectDetail';
import ScheduleTab from './components/ScheduleTab';
import ProfileTab from './components/ProfileTab';

export default function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'schedule' | 'study' | 'profile'>('study');
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [isAiAvailable, setIsAiAvailable] = useState(false);
  const [headerSearchFocused, setHeaderSearchFocused] = useState(false);
  const [headerSearchQuery, setHeaderSearchQuery] = useState('');

  // 1. Initial State for Subjects matching the image mockup exactly
  const [subjects, setSubjects] = useState<Subject[]>(() => {
    const saved = localStorage.getItem('eduflow_subjects');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'math',
        name: 'Mathematics',
        topic: 'Advanced Calculus',
        description: 'Comprehensive analysis of calculus, integrals, limits, and multi-variable equations.',
        docCount: 24,
        completion: 78,
        tag: 'Active',
        icon: 'SquareSigma',
        color: 'indigo'
      },
      {
        id: 'physics',
        name: 'Physics',
        topic: 'Quantum Mechanics',
        description: 'Basic introduction to quantum mechanics, thermodynamics, wave equations, and particles.',
        docCount: 18,
        completion: 42,
        tag: 'Exam Prep',
        icon: 'Rocket',
        color: 'emerald'
      },
      {
        id: 'literature',
        name: 'Literature',
        topic: '19th Century Classics',
        description: 'Romanticist literature, prose analysis, drama reading logs, and vocabulary sheets.',
        docCount: 12,
        completion: 15,
        tag: 'New',
        icon: 'BookOpen',
        color: 'cyan'
      },
      {
        id: 'economics',
        name: 'Economics',
        topic: 'Macroeconomics',
        description: 'Inflation rates, fiscal policy logs, banking simulations, and trade theories.',
        docCount: 30,
        completion: 92,
        tag: 'Urgent',
        icon: 'TrendingUp',
        color: 'rose'
      },
      {
        id: 'psychology',
        name: 'Psychology',
        topic: 'Behavioral Patterns',
        description: 'Elective course detailing cognitive behavioral patterns, perception theory, and mental bias.',
        docCount: 8,
        completion: 60,
        tag: 'Elective',
        icon: 'Brain',
        color: 'amber'
      }
    ];
  });

  // 2. Initial State for PDF/Doc files matching the image mockup
  const [documents, setDocuments] = useState<DocumentFile[]>(() => {
    const saved = localStorage.getItem('eduflow_documents');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'doc1',
        name: 'Calculus_Formula_Sheet.pdf',
        subjectId: 'math',
        subjectName: 'Mathematics',
        openedAt: '2 hours ago',
        fileType: 'pdf',
        content: `CÁLCULO DIFERENCIAL E INTEGRAL - FORMULÁRIO BÁSICO
1. Limites Fundamentais:
   lim (x->0) sen(x)/x = 1
   lim (x->oo) (1 + 1/x)^x = e

2. Regras de Derivação:
   d/dx [x^n] = n * x^(n-1) (Regra do Tombo)
   d/dx [u * v] = u'v + uv' (Regra do Produto)
   d/dx [u / v] = (u'v - uv') / v^2 (Regra do Quociente)
   d/dx [f(g(x))] = f'(g(x)) * g'(x) (Regra da Cadeia)

3. Integrais Comuns:
   Int x^n dx = (x^(n+1))/(n+1) + C (para n != -1)
   Int 1/x dx = ln|x| + C
   Int e^x dx = e^x + C
   Int sen(x) dx = -cos(x) + C
   Int cos(x) dx = sen(x) + C`
      },
      {
        id: 'doc2',
        name: 'Thermodynamics_Notes_v2.docx',
        subjectId: 'physics',
        subjectName: 'Physics',
        openedAt: 'Opened yesterday',
        fileType: 'docx',
        content: `TERMOCINÉTICA E TERMODINÂMICA CLÁSSICA
1. Lei Zero da Termodinâmica:
   Se dois corpos A e B estão em equilíbrio térmico com um terceiro corpo C, então A e B estão em equilíbrio térmico entre si. Define o conceito de temperatura.

2. Primeira Lei da Termodinâmica (Conservação da Energia):
   dU = dQ - dW
   Onde dU é a variação de energia interna, dQ é o calor adicionado ao sistema e dW é o trabalho realizado pelo sistema sobre o meio.

3. Segunda Lei da Termodinâmica (Entropia):
   A entropia de um sistema isolado que não está em equilíbrio térmico tende a aumentar com o tempo, até atingir o valor máximo no equilíbrio térmico. É impossível converter integralmente calor em trabalho de forma contínua.`
      }
    ];
  });

  // 3. Initial State for Calendar agenda items
  const [events, setEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem('eduflow_events');
    if (saved) return JSON.parse(saved);
    
    const todayStr = new Date().toISOString().split('T')[0];
    const tomorrowStr = new Date();
    tomorrowStr.setDate(tomorrowStr.getDate() + 1);
    const tomStr = tomorrowStr.toISOString().split('T')[0];

    return [
      {
        id: 'ev1',
        title: 'Revisar Folha de Fórmulas',
        date: todayStr,
        time: '14:30',
        subjectId: 'math',
        completed: false,
        type: 'study'
      },
      {
        id: 'ev2',
        title: 'Prova de Termodinâmica',
        date: todayStr,
        time: '09:00',
        subjectId: 'physics',
        completed: true,
        type: 'exam'
      },
      {
        id: 'ev3',
        title: 'Trabalho de Teoria Monetária',
        date: tomStr,
        time: '11:00',
        subjectId: 'economics',
        completed: false,
        type: 'assignment'
      }
    ];
  });

  // 4. Initial profile information
  const [profile, setProfile] = useState<Profile>(() => {
    const saved = localStorage.getItem('eduflow_profile');
    if (saved) return JSON.parse(saved);
    return {
      name: 'Amanda Queiroz',
      course: 'Ciência da Computação',
      dailyTarget: 60,
      streakDays: 4
    };
  });

  // Check if server-side Gemini AI secret is active
  useEffect(() => {
    fetch('/api/ai/status')
      .then(res => res.json())
      .then(data => setIsAiAvailable(data.available))
      .catch(() => setIsAiAvailable(false));
  }, []);

  // Save changes to localStorage for state persistence
  useEffect(() => {
    localStorage.setItem('eduflow_subjects', JSON.stringify(subjects));
  }, [subjects]);

  useEffect(() => {
    localStorage.setItem('eduflow_documents', JSON.stringify(documents));
  }, [documents]);

  useEffect(() => {
    localStorage.setItem('eduflow_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('eduflow_profile', JSON.stringify(profile));
  }, [profile]);

  // Handle addition of a new subject
  const handleAddSubject = (newSub: Omit<Subject, 'id'>) => {
    const id = Math.random().toString();
    const created: Subject = {
      ...newSub,
      id
    };
    setSubjects(prev => [...prev, created]);
  };

  const handleUpdateSubject = (updatedSub: Subject) => {
    setSubjects(prev => prev.map(s => s.id === updatedSub.id ? updatedSub : s));
    if (selectedSubject && selectedSubject.id === updatedSub.id) {
      setSelectedSubject(updatedSub);
    }
  };

  const handleDeleteSubject = (id: string) => {
    setSubjects(prev => prev.filter(s => s.id !== id));
    setDocuments(prev => prev.filter(d => d.subjectId !== id));
    setEvents(prev => prev.filter(e => e.subjectId !== id));
    setSelectedSubject(null);
  };

  // Handle doc generation
  const handleAddDocument = (name: string, content: string) => {
    if (!selectedSubject) return;
    const newDoc: DocumentFile = {
      id: Math.random().toString(),
      name,
      subjectId: selectedSubject.id,
      subjectName: selectedSubject.name,
      openedAt: 'Just now',
      fileType: name.toLowerCase().endsWith('.pdf') ? 'pdf' : 'docx',
      content
    };

    setDocuments(prev => [newDoc, ...prev]);
    // increment document count in subject
    handleUpdateSubject({
      ...selectedSubject,
      docCount: selectedSubject.docCount + 1
    });
  };

  const handleDeleteDocument = (id: string) => {
    setDocuments(prev => prev.filter(d => d.id !== id));
    if (selectedSubject) {
      handleUpdateSubject({
        ...selectedSubject,
        docCount: Math.max(0, selectedSubject.docCount - 1)
      });
    }
  };

  // Calendar actions
  const handleAddEvent = (newEv: Omit<CalendarEvent, 'id'>) => {
    const id = Math.random().toString();
    setEvents(prev => [...prev, { ...newEv, id }]);
  };

  const handleToggleEvent = (id: string) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, completed: !e.completed } : e));
  };

  const handleDeleteEvent = (id: string) => {
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  // Profile actions
  const handleUpdateProfile = (newProfile: Profile) => {
    setProfile(newProfile);
  };

  // Navigating to profile via clicking top avatar
  const handleTopAvatarClick = () => {
    setActiveTab('profile');
    setSelectedSubject(null);
  };

  return (
    <div className="bg-[#111318] text-white min-h-screen font-sans">
      
      {/* 1. Global Top AppBar Header */}
      <header className="fixed top-0 left-0 w-full z-45 bg-[#111318]/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-5 h-16">
        <div className="flex items-center gap-3">
          {/* User profile avatar clickable */}
          <button 
            onClick={handleTopAvatarClick}
            className="w-10 h-10 rounded-full overflow-hidden border-2 border-indigo-500/80 hover:scale-105 active:scale-95 transition focus:outline-none"
            title="Ver Perfil"
          >
            <img 
              alt="Avatar do perfil" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLGiYVojtI0M4mkZKsMQIlgOA-xUL0lisKQJQLSUiEQQ6qgtkRf315H1E7u4zcbPhIu9qWuq6dzIfCIK7bF7F01iBtJkH0ykDTUm_gvHkKVhnLFZoOtYuMR8rS2oGbve9FWmYjYfexwm4s6J3cemGAdRx3Cd0HPuKFDhTu9q6OvsBdxNh38hw0XhvjGutGfGsc1Iqh7Xf153ET1ZQhSuN2e2p5sVhbq7DvmZBNAMbzxoPyV5ZjyCbsgRym-w4G0IsHPIxToPeuuNs"
              className="w-full h-full object-cover"
            />
          </button>
          
          <span 
            className="text-lg font-black tracking-tight text-indigo-400 bg-gradient-to-r from-indigo-400 to-indigo-300 bg-clip-text text-transparent cursor-pointer"
            onClick={() => {
              setActiveTab('study');
              setSelectedSubject(null);
            }}
          >
            EduFlow
          </span>
        </div>

        {/* Search header trigger */}
        <button 
          onClick={() => {
            setActiveTab('study');
            setSelectedSubject(null);
            // Search will auto-focus
          }}
          className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 active:scale-95 transition text-indigo-400"
          title="Pesquisar disciplinas"
        >
          <Search className="w-5 h-5" />
        </button>
      </header>

      {/* 2. Main Content viewport wrapper */}
      <main className="max-w-4xl mx-auto pt-24 px-5 pb-28">
        
        {/* Render pages depending on current active tab */}
        {activeTab === 'study' && (
          <>
            {!selectedSubject ? (
              <StudyTab 
                subjects={subjects}
                recentFiles={documents.slice(0, 3)}
                onSelectSubject={(sub) => setSelectedSubject(sub)}
                onAddSubject={handleAddSubject}
                onSelectFile={(file) => {
                  // find linked subject
                  const sub = subjects.find(s => s.id === file.subjectId);
                  if (sub) {
                    setSelectedSubject(sub);
                  }
                }}
              />
            ) : (
              <SubjectDetail 
                subject={selectedSubject}
                documents={documents.filter(d => d.subjectId === selectedSubject.id)}
                onBack={() => setSelectedSubject(null)}
                onUpdateSubject={handleUpdateSubject}
                onDeleteSubject={handleDeleteSubject}
                onAddDocument={handleAddDocument}
                onDeleteDocument={handleDeleteDocument}
              />
            )}
          </>
        )}

        {activeTab === 'dashboard' && (
          <DashboardTab 
            subjects={subjects}
            streakDays={profile.streakDays}
            userName={profile.name}
            onNavigateToTab={(tab) => {
              setActiveTab(tab);
              setSelectedSubject(null);
            }}
          />
        )}

        {activeTab === 'schedule' && (
          <ScheduleTab 
            events={events}
            subjects={subjects}
            onAddEvent={handleAddEvent}
            onToggleEvent={handleToggleEvent}
            onDeleteEvent={handleDeleteEvent}
          />
        )}

        {activeTab === 'profile' && (
          <ProfileTab 
            profile={profile}
            onUpdateProfile={handleUpdateProfile}
            isAiAvailable={isAiAvailable}
          />
        )}

      </main>

      {/* 3. Immersive Bottom Tab bar */}
      <nav className="fixed bottom-0 left-0 w-full h-20 bg-[#111318]/90 backdrop-blur-xl border-t border-white/5 flex justify-around items-center px-4 pb-4 shadow-lg z-40">
        
        {/* Dashboard Navigation button */}
        <button 
          onClick={() => {
            setActiveTab('dashboard');
            setSelectedSubject(null);
          }}
          className={`flex flex-col items-center justify-center text-[10px] font-bold py-1 transition-all active:scale-90 ${
            activeTab === 'dashboard' 
              ? 'text-indigo-400' 
              : 'text-slate-500 hover:text-slate-350'
          }`}
        >
          <LayoutDashboard className="w-5 h-5 mb-0.5" />
          <span>Dashboard</span>
        </button>

        {/* Schedule Navigation button */}
        <button 
          onClick={() => {
            setActiveTab('schedule');
            setSelectedSubject(null);
          }}
          className={`flex flex-col items-center justify-center text-[10px] font-bold py-1 transition-all active:scale-90 ${
            activeTab === 'schedule' 
              ? 'text-indigo-400' 
              : 'text-slate-500 hover:text-slate-350'
          }`}
        >
          <Calendar className="w-5 h-5 mb-0.5" />
          <span>Agenda</span>
        </button>

        {/* Study Navigation Button (Stylized differently as requested in active mockup) */}
        <button 
          onClick={() => {
            setActiveTab('study');
            setSelectedSubject(null);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl px-6 py-2 transition-all active:scale-95 ${
            activeTab === 'study' 
              ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/20 shadow-[0_0_12px_rgba(16,185,129,0.15)] font-black text-xs' 
              : 'text-slate-500 hover:text-slate-350 text-[10px] font-bold'
          }`}
        >
          <BookOpen className="w-5 h-5 mb-0.5" />
          <span>Estudo</span>
        </button>

        {/* Profile Navigation button */}
        <button 
          onClick={() => {
            setActiveTab('profile');
            setSelectedSubject(null);
          }}
          className={`flex flex-col items-center justify-center text-[10px] font-bold py-1 transition-all active:scale-90 ${
            activeTab === 'profile' 
              ? 'text-indigo-400' 
              : 'text-slate-500 hover:text-slate-350'
          }`}
        >
          <User className="w-5 h-5 mb-0.5" />
          <span>Perfil</span>
        </button>

      </nav>

    </div>
  );
}
