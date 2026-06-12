/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  SquareSigma, Rocket, BookOpen, TrendingUp, Brain, Plus, 
  Search, FileText, ChevronRight, X, Sparkles, BookOpenText 
} from 'lucide-react';
import { Subject, DocumentFile } from '../types';

interface StudyTabProps {
  subjects: Subject[];
  recentFiles: DocumentFile[];
  onSelectSubject: (subject: Subject) => void;
  onAddSubject: (subject: Omit<Subject, 'id'>) => void;
  onSelectFile: (file: DocumentFile) => void;
}

export default function StudyTab({ 
  subjects, 
  recentFiles, 
  onSelectSubject, 
  onAddSubject,
  onSelectFile
}: StudyTabProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form states for adding subject
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('');
  const [description, setDescription] = useState('');
  const [tag, setTag] = useState('Active');
  const [icon, setIcon] = useState('SquareSigma');
  const [color, setColor] = useState<'indigo' | 'emerald' | 'cyan' | 'rose' | 'amber' | 'violet'>('indigo');
  const [completion, setCompletion] = useState(0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !topic.trim()) return;

    onAddSubject({
      name,
      description: description || `Study notes for ${name}`,
      topic,
      docCount: 0,
      completion: Number(completion) || 0,
      tag,
      icon,
      color,
    });

    // Reset form
    setName('');
    setTopic('');
    setDescription('');
    setTag('Active');
    setIcon('SquareSigma');
    setColor('indigo');
    setCompletion(0);
    setIsModalOpen(false);
  };

  // Filter subjects by search
  const filteredSubjects = subjects.filter(sub => 
    sub.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.topic.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Filter files by search
  const filteredFiles = recentFiles.filter(file => 
    file.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    file.subjectName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Map icon names from SQLite/JSON to Lucide components
  const renderSubjectIcon = (iconName: string, colorClass: string) => {
    switch (iconName) {
      case 'SquareSigma':
      case 'functions':
        return <SquareSigma className={`w-5 h-5 ${colorClass}`} />;
      case 'Rocket':
      case 'rocket_launch':
        return <Rocket className={`w-5 h-5 ${colorClass}`} />;
      case 'BookOpen':
      case 'auto_stories':
        return <BookOpen className={`w-5 h-5 ${colorClass}`} />;
      case 'TrendingUp':
      case 'trending_up':
        return <TrendingUp className={`w-5 h-5 ${colorClass}`} />;
      case 'Brain':
      case 'psychology':
        return <Brain className={`w-5 h-5 ${colorClass}`} />;
      default:
        return <BookOpenText className={`w-5 h-5 ${colorClass}`} />;
    }
  };

  const getBadgeColors = (tagStr: string) => {
    const lowered = tagStr.toLowerCase();
    if (lowered.includes('active') || lowered.includes('ativo')) {
      return 'bg-indigo-500/20 text-indigo-300';
    } else if (lowered.includes('exam') || lowered.includes('prova') || lowered.includes('prep')) {
      return 'bg-emerald-500/20 text-emerald-300';
    } else if (lowered.includes('new') || lowered.includes('novo')) {
      return 'bg-cyan-500/20 text-cyan-300';
    } else if (lowered.includes('urgent') || lowered.includes('urgente')) {
      return 'bg-rose-500/20 text-rose-300';
    } else {
      return 'bg-slate-500/20 text-slate-300'; // Elective or other
    }
  };

  const getSubjectColorClasses = (colorName: string) => {
    switch (colorName) {
      case 'indigo':
        return {
          border: 'bg-indigo-600',
          filler: 'bg-indigo-600 shadow-[0_0_8px_rgba(79,70,229,0.7)]',
          iconBg: 'bg-indigo-500/10',
          text: 'text-indigo-400',
        };
      case 'emerald':
        return {
          border: 'bg-emerald-500',
          filler: 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]',
          iconBg: 'bg-emerald-500/10',
          text: 'text-emerald-400',
        };
      case 'cyan':
        return {
          border: 'bg-cyan-500',
          filler: 'bg-cyan-500 shadow-[0_0_8px_rgba(6,182,212,0.7)]',
          iconBg: 'bg-cyan-500/10',
          text: 'text-cyan-400',
        };
      case 'rose':
        return {
          border: 'bg-rose-500',
          filler: 'bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.7)]',
          iconBg: 'bg-rose-500/10',
          text: 'text-rose-400',
        };
      case 'amber':
        return {
          border: 'bg-amber-500',
          filler: 'bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.7)]',
          iconBg: 'bg-amber-500/10',
          text: 'text-amber-400',
        };
      default:
        return {
          border: 'bg-violet-500',
          filler: 'bg-violet-500 shadow-[0_0_8px_rgba(139,92,246,0.7)]',
          iconBg: 'bg-violet-500/10',
          text: 'text-violet-400',
        };
    }
  };

  return (
    <div className="space-y-6 animate-fade-in relative">
      {/* Search Bar Top */}
      <div className="relative">
        <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
          <Search className="w-4 h-4" />
        </span>
        <input 
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Pesquisar materiais, matérias ou tópicos..."
          className="w-full bg-surface-container border border-white/5 outline-none font-sans text-xs rounded-xl pl-10 pr-4 py-3 placeholder-slate-500 text-white focus:border-indigo-500/50 transition focus:bg-indigo-950/5"
        />
      </div>

      {/* Main Study Header */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Estudos & Disciplinas</h2>
        <p className="text-xs text-slate-400 mt-1 leading-normal">Monitore seu foco, registre materiais pedagógicos e simule simulados gabaritados.</p>
      </div>

      {/* Bento Grid Subjects */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredSubjects.map(sub => {
          const classes = getSubjectColorClasses(sub.color);
          
          return (
            <div 
              key={sub.id} 
              onClick={() => onSelectSubject(sub)}
              className="bg-surface-container rounded-2xl border border-white/5 p-4 flex flex-col relative overflow-hidden group cursor-pointer hover:border-white/10 transition duration-300"
            >
              {/* Highlight bar line left */}
              <div className={`absolute left-0 top-0 bottom-0 w-1 ${classes.border}`}></div>
              
              {/* Top Icons & Badges Row */}
              <div className="flex justify-between items-start mb-6">
                <div className={`w-11 h-11 rounded-xl ${classes.iconBg} flex items-center justify-center`}>
                  {renderSubjectIcon(sub.icon, classes.text)}
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getBadgeColors(sub.tag)}`}>
                  {sub.tag}
                </span>
              </div>

              {/* Subject Information */}
              <h3 className="text-base font-bold text-white group-hover:text-indigo-300 transition duration-200 line-clamp-1">{sub.name}</h3>
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                {sub.docCount} {sub.docCount === 1 ? 'Documento' : 'Documentos'} • {sub.topic}
              </p>

              {/* Completion Progress Slider area */}
              <div className="mt-8">
                <div className="flex justify-between items-center text-xs mb-1 font-semibold">
                  <span className="text-slate-400">Progresso</span>
                  <span className={classes.text}>{sub.completion}%</span>
                </div>
                <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${classes.filler} transition-all duration-1000 ease-out`}
                    style={{ width: `${sub.completion}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}

        {/* Add New Subject Placeholder card */}
        <div 
          onClick={() => setIsModalOpen(true)}
          className="border-2 border-dashed border-white/10 hover:border-indigo-500/40 p-4 rounded-2xl flex flex-col items-center justify-center text-center cursor-pointer group bg-white/1 transition duration-300"
        >
          <div className="w-10 h-10 rounded-full bg-white/2 group-hover:bg-indigo-600 text-slate-400 group-hover:text-white transition duration-300 flex items-center justify-center">
            <Plus className="w-5 h-5" />
          </div>
          <p className="mt-3 text-sm font-semibold text-slate-400 group-hover:text-indigo-400 transition">Adicionar Disciplina</p>
        </div>
      </div>

      {/* Secondary Section: Recent Files */}
      <section className="pt-2">
        <h3 className="text-base font-bold text-white mb-3">Acessados Recentemente</h3>
        {filteredFiles.length === 0 ? (
          <div className="p-6 bg-surface-container/30 border border-white/5 text-center text-slate-500 rounded-xl">
            Nenhum documento lido ainda. Toque em uma disciplina para adicionar documentos!
          </div>
        ) : (
          <div className="space-y-2">
            {filteredFiles.map(file => (
              <div 
                key={file.id}
                onClick={() => onSelectFile(file)}
                className="flex items-center p-3 bg-surface-container hover:bg-surface-container-high border border-white/5 hover:border-white/10 rounded-xl cursor-pointer group transition"
              >
                <div className="w-9 h-9 bg-indigo-500/10 text-indigo-400 rounded-lg flex items-center justify-center">
                  <FileText className="w-4 h-4" />
                </div>
                <div className="flex-1 ml-3.5">
                  <h4 className="text-xs font-semibold text-white group-hover:text-indigo-300 transition duration-150 line-clamp-1">{file.name}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5">Lido {file.openedAt} • {file.subjectName}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 transition" />
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Absolute Bottom Right Floating Action Button (FAB) */}
      <button 
        onClick={() => setIsModalOpen(true)}
        className="fixed bottom-24 right-5 w-12 h-12 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg hover:shadow-indigo-600/20 active:scale-95 transition-all duration-200 z-50 flex items-center justify-center border border-indigo-500/30"
      >
        <Plus className="w-6 h-6" />
      </button>

      {/* Premium custom Add Subject Dialog/Overlay Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-high border border-white/10 w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-indigo-950/20">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-400" />
                Nova Disciplina de Estudos
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold uppercase tracking-wider">Nome da Disciplina</label>
                <input 
                  type="text" 
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ex: Engenharia Civil, Direito Civil, Química" 
                  required
                  className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2.5 text-white placeholder-slate-650 focus:border-indigo-500/50 text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold uppercase tracking-wider">Tópico Inicial</label>
                  <input 
                    type="text" 
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Ex: Hidraúlica Básica, Contratos, Orgânica" 
                    required
                    className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2.5 text-white placeholder-slate-650 focus:border-indigo-500/50 text-[11px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold uppercase tracking-wider">Classificação Tag</label>
                  <select 
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2.5 text-white font-sans text-[11px]"
                  >
                    <option value="Active" className="bg-surface-container">Ativo</option>
                    <option value="Exam Prep" className="bg-surface-container">Para Provas</option>
                    <option value="New" className="bg-surface-container">Novo Curso</option>
                    <option value="Urgent" className="bg-surface-container">Urgente</option>
                    <option value="Elective" className="bg-surface-container">Optativo</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold uppercase tracking-wider">Descrição Opcional</label>
                <input 
                  type="text" 
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Ex: Teoria de Hidrômetros e canais abertos..." 
                  className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2.5 text-white placeholder-slate-650 focus:border-indigo-500/50 text-[11px]"
                />
              </div>

              {/* Theme and Icon customizations */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold uppercase tracking-wider">Cor de Destaque</label>
                  <div className="flex gap-1.5 mt-1.5">
                    {(['indigo', 'emerald', 'cyan', 'rose', 'amber', 'violet'] as const).map(c => {
                      const activeRing = color === c ? 'ring-2 ring-white scale-110' : 'opacity-60 hover:opacity-100';
                      const colorClass = 
                        c === 'indigo' ? 'bg-indigo-500' :
                        c === 'emerald' ? 'bg-emerald-500' :
                        c === 'cyan' ? 'bg-cyan-500' :
                        c === 'rose' ? 'bg-rose-500' :
                        c === 'amber' ? 'bg-amber-500' :
                        'bg-violet-500';
                      return (
                        <button 
                          key={c}
                          type="button"
                          onClick={() => setColor(c)}
                          className={`w-5 h-5 rounded-full ${colorClass} ${activeRing} transition`}
                        />
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold uppercase tracking-wider">Ícone Principal</label>
                  <div className="flex gap-2 mt-1 bg-white/2 p-1.5 rounded-lg border border-white/5 justify-around">
                    {(['SquareSigma', 'Rocket', 'BookOpen', 'TrendingUp', 'Brain'] as const).map(ic => (
                      <button
                        key={ic}
                        type="button"
                        onClick={() => setIcon(ic)}
                        className={`p-1.5 rounded-lg transition ${icon === ic ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}
                      >
                        {ic === 'SquareSigma' && <SquareSigma className="w-3.5 h-3.5" />}
                        {ic === 'Rocket' && <Rocket className="w-3.5 h-3.5" />}
                        {ic === 'BookOpen' && <BookOpen className="w-3.5 h-3.5" />}
                        {ic === 'TrendingUp' && <TrendingUp className="w-3.5 h-3.5" />}
                        {ic === 'Brain' && <Brain className="w-3.5 h-3.5" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progress Slider */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-slate-400 font-semibold uppercase tracking-wider">
                  <span>Progresso Inicial</span>
                  <span className="text-white">{completion}%</span>
                </div>
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={completion}
                  onChange={(e) => setCompletion(Number(e.target.value))}
                  className="w-full accent-indigo-500 bg-white/5 h-1 rounded"
                />
              </div>

              {/* Form buttons */}
              <div className="flex gap-2 pt-2 justify-end text-[11px] font-semibold">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-white/2 hover:bg-white/5 text-slate-300 rounded-xl transition"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl transition active:scale-95"
                >
                  Criar Disciplina
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
