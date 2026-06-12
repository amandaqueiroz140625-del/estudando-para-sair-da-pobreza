/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  ArrowLeft, FileText, Plus, Trash2, Edit, Sparkles, Copy, 
  Check, RefreshCw, HelpCircle, ChevronRight, BookOpen, AlertCircle
} from 'lucide-react';
import { Subject, DocumentFile, Flashcard, QuizQuestion } from '../types';

interface SubjectDetailProps {
  subject: Subject;
  documents: DocumentFile[];
  onBack: () => void;
  onUpdateSubject: (subject: Subject) => void;
  onDeleteSubject: (id: string) => void;
  onAddDocument: (name: string, content: string) => void;
  onDeleteDocument: (id: string) => void;
}

export default function SubjectDetail({
  subject,
  documents,
  onBack,
  onUpdateSubject,
  onDeleteSubject,
  onAddDocument,
  onDeleteDocument
}: SubjectDetailProps) {
  const [activeSubTab, setActiveSubTab] = useState<'docs' | 'summarizer' | 'flashcards' | 'quiz'>('docs');
  
  // Document Add state
  const [isAddingDoc, setIsAddingDoc] = useState(false);
  const [newDocName, setNewDocName] = useState('');
  const [newDocContent, setNewDocContent] = useState('');

  // AI Summarizer states
  const [summarizerTopic, setSummarizerTopic] = useState(subject.topic);
  const [summaryResult, setSummaryResult] = useState('');
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [summaryCopied, setSummaryCopied] = useState(false);

  // AI Flashcards states
  const [flashcardTopic, setFlashcardTopic] = useState(subject.topic);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [flashcardsLoading, setFlashcardsLoading] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // AI Quiz states
  const [quizTopic, setQuizTopic] = useState(subject.topic);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [quizLoading, setQuizLoading] = useState(false);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [optionConfirmed, setOptionConfirmed] = useState(false);
  const [quizScore, setQuizScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  // Subject Edit states
  const [isEditingSubject, setIsEditingSubject] = useState(false);
  const [editName, setEditName] = useState(subject.name);
  const [editTopic, setEditTopic] = useState(subject.topic);
  const [editDescription, setEditDescription] = useState(subject.description);
  const [editTag, setEditTag] = useState(subject.tag);

  const handleUpdateSubject = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSubject({
      ...subject,
      name: editName,
      topic: editTopic,
      description: editDescription,
      tag: editTag
    });
    setIsEditingSubject(false);
  };

  const handleProgressChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onUpdateSubject({
      ...subject,
      completion: Number(e.target.value)
    });
  };

  const handleAddDocSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDocName.trim()) return;
    onAddDocument(
      newDocName, 
      newDocContent || `Conteúdo teórico sobre ${newDocName} para a disciplina de ${subject.name}.`
    );
    setNewDocName('');
    setNewDocContent('');
    setIsAddingDoc(false);
  };

  // call server-side AI Summarizer
  const handleGenerateSummary = async () => {
    if (!summarizerTopic.trim() || summaryLoading) return;
    setSummaryLoading(true);
    setSummaryResult('');

    try {
      const res = await fetch('/api/ai/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          topic: summarizerTopic,
          subjectName: subject.name
        })
      });
      const data = await res.json();
      if (res.ok) {
        setSummaryResult(data.summary);
      } else {
        throw new Error(data.error || 'Erro ao gerar resumo');
      }
    } catch (err: any) {
      console.error(err);
      setSummaryResult(`⚠️ **Erro:** Não foi possível contactar o EduFlow AI para gerar o resumo académico.\n\n*Por favor declare a GEMINI_API_KEY no painel de Secrets ou certifique-se de que o servidor local está em funcionamento.*`);
    } finally {
      setSummaryLoading(false);
    }
  };

  // call server-side AI Flashcards
  const handleGenerateFlashcards = async () => {
    if (!flashcardTopic.trim() || flashcardsLoading) return;
    setFlashcardsLoading(true);
    setFlashcards([]);
    setCurrentIdx(0);
    setIsFlipped(false);

    try {
      const res = await fetch('/api/ai/flashcards', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: flashcardTopic,
          subjectName: subject.name
        })
      });
      const data = await res.json();
      if (res.ok) {
        setFlashcards(data.flashcards);
      } else {
        throw new Error(data.error || 'Falha ao receber cartões');
      }
    } catch (err: any) {
      console.error(err);
      alert('Não foi possível gerar flashcards com o EduFlow AI. Verifique os segredos.');
    } finally {
      flashcardsLoading(false);
    }
  };

  // call server-side AI Quiz
  const handleGenerateQuiz = async () => {
    if (!quizTopic.trim() || quizLoading) return;
    setQuizLoading(true);
    setQuizQuestions([]);
    setCurrentQuestionIdx(0);
    setSelectedOption(null);
    setOptionConfirmed(false);
    setQuizScore(0);
    setQuizFinished(false);

    try {
      const res = await fetch('/api/ai/quiz', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: quizTopic,
          subjectName: subject.name
        })
      });
      const data = await res.json();
      if (res.ok) {
        setQuizQuestions(data.quiz);
      } else {
        throw new Error(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Não foi possível gerar as perguntas do simulado. Verifique os segredos.');
    } finally {
      quizLoading(false);
    }
  };

  const handleOptionSelect = (optionIdx: number) => {
    if (optionConfirmed) return;
    setSelectedOption(optionIdx);
  };

  const handleConfirmOption = () => {
    if (selectedOption === null || optionConfirmed) return;
    setOptionConfirmed(true);
    
    if (selectedOption === quizQuestions[currentQuestionIdx].answerIndex) {
      setQuizScore(prev => prev + 1);
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setOptionConfirmed(false);
    
    if (currentQuestionIdx + 1 < quizQuestions.length) {
      setCurrentQuestionIdx(prev => prev + 1);
    } else {
      setQuizFinished(true);
    }
  };

  const copySummaryText = () => {
    if (!summaryResult) return;
    navigator.clipboard.writeText(summaryResult);
    setSummaryCopied(true);
    setTimeout(() => setSummaryCopied(false), 2000);
  };

  const loadDocumentContentToTool = (doc: DocumentFile, tool: 'summarizer' | 'flashcards' | 'quiz') => {
    const docText = `${doc.name}\n\n${doc.content || ''}`;
    if (tool === 'summarizer') {
      setSummarizerTopic(docText);
      setActiveSubTab('summarizer');
    } else if (tool === 'flashcards') {
      setFlashcardTopic(docText);
      setActiveSubTab('flashcards');
    } else {
      setQuizTopic(docText);
      setActiveSubTab('quiz');
    }
  };

  const getThemeColorClass = () => {
    switch (subject.color) {
      case 'indigo': return 'text-indigo-400 bg-indigo-500/10 border-indigo-500/20 hover:bg-indigo-500/20';
      case 'emerald': return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 hover:bg-emerald-500/20';
      case 'cyan': return 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20 hover:bg-cyan-500/20';
      case 'rose': return 'text-rose-400 bg-rose-500/10 border-rose-500/20 hover:bg-rose-500/20';
      case 'amber': return 'text-amber-400 bg-amber-500/10 border-amber-500/20 hover:bg-amber-500/20';
      default: return 'text-violet-400 bg-violet-500/10 border-violet-500/20 hover:bg-violet-500/20';
    }
  };

  const getProgressBarClass = () => {
    switch (subject.color) {
      case 'indigo': return 'bg-indigo-600';
      case 'emerald': return 'bg-emerald-500';
      case 'cyan': return 'bg-cyan-500';
      case 'rose': return 'bg-rose-500';
      case 'amber': return 'bg-amber-500';
      default: return 'bg-violet-500';
    }
  };

  const getSubTextThemeColor = () => {
    switch (subject.color) {
      case 'indigo': return 'text-indigo-400';
      case 'emerald': return 'text-emerald-400';
      case 'cyan': return 'text-cyan-400';
      case 'rose': return 'text-rose-400';
      case 'amber': return 'text-amber-400';
      default: return 'text-violet-400';
    }
  };

  return (
    <div className="space-y-6 pb-20 animate-fade-in font-sans">
      
      {/* Back Header Nav bar */}
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para Matérias
        </button>

        <div className="flex gap-1.5">
          <button 
            onClick={() => setIsEditingSubject(true)}
            className="p-2 hover:bg-white/5 border border-white/5 rounded-xl text-slate-400 hover:text-white transition"
            title="Editar Matéria"
          >
            <Edit className="w-3.5 h-3.5" />
          </button>
          <button 
            onClick={() => {
              if (confirm(`Excluir permanentemente a disciplina "${subject.name}"?`)) {
                onDeleteSubject(subject.id);
              }
            }}
            className="p-2 hover:bg-rose-500/10 border border-white/5 rounded-xl text-slate-400 hover:text-rose-400 transition"
            title="Excluir Matéria"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Main Stats Header */}
      {!isEditingSubject ? (
        <div className="bg-surface-container rounded-2xl p-5 border border-white/5 relative overflow-hidden">
          <div className="absolute right-0 top-0 w-32 h-32 opacity-10 bg-indigo-500 rounded-full blur-2xl"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                {subject.tag}
              </span>
              <span className="text-[10px] font-semibold text-slate-500">
                {documents.length} {documents.length === 1 ? 'material' : 'materiais'} cadastrados
              </span>
            </div>
            
            <h2 className="text-xl font-bold text-white mt-1.5">{subject.name}</h2>
            <p className="text-xs text-slate-400 mt-1">{subject.topic} — {subject.description}</p>

            <div className="mt-5 space-y-1.5 border-t border-slate-500/10 pt-4">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-semibold uppercase tracking-wider">Alterar Conclusão</span>
                <span className={`font-bold ${getSubTextThemeColor()}`}>{subject.completion}%</span>
              </div>
              <div className="flex items-center gap-3">
                <input 
                  type="range"
                  min="0"
                  max="100"
                  value={subject.completion}
                  onChange={handleProgressChange}
                  className="flex-1 accent-indigo-500 h-1.5 rounded-full bg-white/5 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleUpdateSubject} className="bg-surface-container rounded-2xl p-5 border border-white/5 space-y-3 font-sans text-xs">
          <div className="space-y-1">
            <label className="block text-slate-400 font-bold uppercase tracking-wider">Nome da Matéria</label>
            <input 
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2 text-white"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-slate-400 font-bold uppercase tracking-wider">Assunto Principal</label>
              <input 
                type="text"
                value={editTopic}
                onChange={(e) => setEditTopic(e.target.value)}
                className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2 text-white"
                required
              />
            </div>
            <div className="space-y-1">
              <label className="block text-slate-400 font-bold uppercase tracking-wider">Classificação Tag</label>
              <select 
                value={editTag}
                onChange={(e) => setEditTag(e.target.value)}
                className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-2 py-2 text-white"
              >
                <option value="Active">Ativo</option>
                <option value="Exam Prep">Para Provas</option>
                <option value="New">Novo Curso</option>
                <option value="Urgent">Urgente</option>
                <option value="Elective">Optativo</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <label className="block text-slate-400 font-bold uppercase tracking-wider">Sinopse Breve</label>
            <input 
              type="text"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2 text-white"
            />
          </div>
          <div className="flex gap-2 justify-end pt-2 text-[11px] font-semibold">
            <button 
              type="button" 
              onClick={() => setIsEditingSubject(false)}
              className="px-3.5 py-1.5 bg-white/2 hover:bg-white/5 rounded-xl text-slate-300"
            >
              Cancelar
            </button>
            <button 
              type="submit" 
              className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-750 text-white rounded-xl active:scale-95 transition"
            >
              Salvar Alterações
            </button>
          </div>
        </form>
      )}

      {/* Internal Navigation Sub-tabs */}
      <div className="border-b border-white/5 flex gap-1 bg-white/1 p-1 rounded-xl">
        <button 
          onClick={() => setActiveSubTab('docs')}
          className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition ${activeSubTab === 'docs' ? 'bg-surface-container text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          📂 Documentos ({documents.length})
        </button>
        <button 
          onClick={() => setActiveSubTab('summarizer')}
          className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 ${activeSubTab === 'summarizer' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          Resumos AI
        </button>
        <button 
          onClick={() => setActiveSubTab('flashcards')}
          className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition ${activeSubTab === 'flashcards' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          🎴 Flashcards AI
        </button>
        <button 
          onClick={() => setActiveSubTab('quiz')}
          className={`flex-1 text-center py-2 text-xs font-semibold rounded-lg transition ${activeSubTab === 'quiz' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
        >
          📝 Quiz AI
        </button>
      </div>

      {/* Sub-tab 1: Documents Section */}
      {activeSubTab === 'docs' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">Lista de Materiais de Apoio</h3>
            <button 
              onClick={() => setIsAddingDoc(true)}
              className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-1.5 active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" />
              Adicionar Documento
            </button>
          </div>

          {/* Add Document panel form */}
          {isAddingDoc && (
            <form onSubmit={handleAddDocSubmit} className="bg-surface-container p-4 rounded-xl border border-white/5 space-y-3 text-xs font-sans">
              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold uppercase tracking-wider">Título do Arquivo</label>
                <input 
                  type="text" 
                  value={newDocName}
                  onChange={(e) => setNewDocName(e.target.value)}
                  placeholder="Ex: Formulario_De_Calculo.pdf" 
                  required
                  className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2 text-white"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold uppercase tracking-wider">Conteúdo Teórico / Notas (Opcional - Usado para os resumos e testes AI)</label>
                <textarea 
                  rows={4}
                  value={newDocContent}
                  onChange={(e) => setNewDocContent(e.target.value)}
                  placeholder="Cole aqui notas de aula, transcrição de slides ou trechos de livros para que a IA consiga criar resumos personalizados e simulados com base neste texto." 
                  className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2 text-white resize-none"
                />
              </div>

              <div className="flex gap-2 justify-end text-[11px] font-semibold pt-1">
                <button 
                  type="button" 
                  onClick={() => setIsAddingDoc(false)}
                  className="px-3.5 py-1.5 bg-white/2 hover:bg-white/5 rounded-xl text-slate-300"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl active:scale-95 transition"
                >
                  Salvar
                </button>
              </div>
            </form>
          )}

          {/* Document list render */}
          {documents.length === 0 ? (
            <div className="text-center py-10 bg-white/1 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs">
              <FileText className="w-10 h-10 mx-auto opacity-30 mb-2.5" />
              Nenhum material acadêmico anexado a esta pasta.<br/>
              Toque no botão superior para registrar notas teóricas ou apostilas!
            </div>
          ) : (
            <div className="space-y-2">
              {documents.map(doc => (
                <div 
                  key={doc.id}
                  className="p-3 bg-surface-container border border-white/5 rounded-xl flex items-center justify-between group"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-indigo-500/10 text-indigo-400 rounded-lg">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-white leading-snug line-clamp-1">{doc.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">Criado {doc.openedAt}</p>
                    </div>
                  </div>

                  {/* AI Quick trigger links or document deleter */}
                  <div className="flex items-center gap-2">
                    <div className="opacity-0 group-hover:opacity-100 transition-opacity flex gap-1">
                      <button 
                        onClick={() => loadDocumentContentToTool(doc, 'summarizer')}
                        className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 hover:bg-indigo-500/20 py-1 px-2.5 rounded-lg border border-indigo-500/10 transition flex items-center gap-1"
                        title="Resumir com IA"
                      >
                        <Sparkles className="w-3 h-3" /> Resumo
                      </button>
                      <button 
                        onClick={() => loadDocumentContentToTool(doc, 'flashcards')}
                        className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 py-1 px-2.5 rounded-lg border border-emerald-500/10 transition"
                        title="Gerar Flashcards com IA"
                      >
                        🎴 Flashcards
                      </button>
                    </div>

                    <button 
                      onClick={() => onDeleteDocument(doc.id)}
                      className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-white/5 rounded-lg transition"
                      title="Excluir Documento"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 2: AI Summarizer */}
      {activeSubTab === 'summarizer' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-indigo-950/20 to-surface-container p-4 rounded-xl border border-white/5 space-y-1">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
              <Sparkles className="w-4 h-4 text-indigo-400 fill-indigo-400/20" />
              Gerador de Resumos Educacionais
            </h3>
            <p className="text-[10px] text-slate-400 leading-normal">
              O EduFlow AI criará um resumo científico estruturado baseado no tópico ou texto digitado abaixo.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Conceito a ser sintetizado (Ou cole anotações do slide):</label>
            <textarea 
              rows={3}
              value={summarizerTopic}
              onChange={(e) => setSummarizerTopic(e.target.value)}
              placeholder="Ex: Mecânica Clássica, Leis de Newton, Funções de várias variáveis"
              className="w-full bg-white/5 border border-white/5 outline-none rounded-xl p-3 text-xs text-white resize-none"
            />
            
            <button 
              onClick={handleGenerateSummary}
              disabled={summaryLoading || !summarizerTopic.trim()}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-xl text-white font-semibold text-xs transition active:scale-95 flex items-center justify-center gap-2 shadow"
            >
              {summaryLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              {summaryLoading ? 'Gerando Notas com o EduFlow AI...' : 'Gerar Resumo Científico'}
            </button>
          </div>

          {/* Summarizer Result flow */}
          {summaryResult && (
            <div className="bg-surface-container border border-white/10 rounded-2xl p-5 space-y-4 relative animate-scale-up">
              <div className="flex justify-between items-center border-b border-white/5 pb-2.5">
                <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded uppercase tracking-wider">Resumo Gerado</span>
                
                <button 
                  onClick={copySummaryText}
                  className="flex items-center gap-1.5 text-[10px] text-slate-400 hover:text-white transition bg-white/5 hover:bg-white/10 px-2 py-1 rounded-lg"
                >
                  {summaryCopied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  {summaryCopied ? 'Copiado!' : 'Copiar'}
                </button>
              </div>

              {/* Render dynamic generated summary text with neat markdown styling simulation */}
              <div className="text-xs text-slate-300 leading-relaxed font-sans space-y-3 max-h-96 overflow-y-auto whitespace-pre-wrap">
                {summaryResult}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 3: AI Flashcards */}
      {activeSubTab === 'flashcards' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-indigo-950/20 to-surface-container p-4 rounded-xl border border-white/5 space-y-1">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
              📝 Flashcards de Autoavaliação com IA
            </h3>
            <p className="text-[10px] text-slate-400 leading-normal">
              Gere perguntas teóricas para testar sua memorização ativa. Clique no cartão para revelar o verso com a resposta!
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Tópico de memorização:</label>
            <input 
              type="text" 
              value={flashcardTopic}
              onChange={(e) => setFlashcardTopic(e.target.value)}
              placeholder="Ex: Tabela Periódica, Limites de Cálculo, Revolução Francesa"
              className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2.5 text-xs text-white"
            />
            
            <button 
              onClick={handleGenerateFlashcards}
              disabled={flashcardsLoading || !flashcardTopic.trim()}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-xl text-white font-semibold text-xs transition active:scale-95 flex items-center justify-center gap-2 shadow"
            >
              {flashcardsLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <BookOpen className="w-4 h-4" />}
              {flashcardsLoading ? 'Extraindo Conceitos Essenciais...' : 'Criar 5 Cartões Inteligentes'}
            </button>
          </div>

          {/* Flashcards container carrousel */}
          {flashcards.length > 0 && (
            <div className="space-y-4 animate-scale-up">
              {/* Render current active card */}
              <div 
                onClick={() => setIsFlipped(!isFlipped)}
                className="w-full h-44 cursor-pointer relative perspective-[1000px] select-none"
              >
                <div className={`w-full h-full relative transition-transform duration-500 transform-style-3d ${isFlipped ? 'rotate-y-180' : ''}`}>
                  
                  {/* Card Front */}
                  <div className="absolute inset-0 bg-surface-container border border-white/10 rounded-2xl p-6 flex flex-col justify-between backface-hidden shadow-lg">
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      <span>🤔 Pergunta {currentIdx + 1} de {flashcards.length}</span>
                      <span>Toque para Virar</span>
                    </div>
                    <p className="text-sm font-bold text-white text-center leading-relaxed px-4 my-auto">{flashcards[currentIdx].front}</p>
                    <div className="text-[10px] text-indigo-400 text-center font-semibold">FRENTE</div>
                  </div>

                  {/* Card Back */}
                  <div className="absolute inset-0 bg-indigo-950/20 border border-indigo-500/30 rounded-2xl p-6 flex flex-col justify-between backface-hidden rotate-y-180 shadow-lg glow-indigo">
                    <div className="flex justify-between items-center text-[10px] text-slate-400 font-bold uppercase tracking-wider">
                      <span>💡 Verso (Gabarito da Memória)</span>
                      <span>Toque para Virar</span>
                    </div>
                    <p className="text-xs font-semibold text-indigo-100 text-center leading-relaxed px-4 my-auto">{flashcards[currentIdx].back}</p>
                    <div className="text-[10px] text-emerald-400 text-center font-bold">VERSO (CORRETO)</div>
                  </div>

                </div>
              </div>

              {/* Navigation controls */}
              <div className="flex justify-between items-center px-2">
                <button 
                  onClick={() => {
                    if (currentIdx > 0) {
                      setCurrentIdx(currentIdx - 1);
                      setIsFlipped(false);
                    }
                  }}
                  disabled={currentIdx === 0}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 disabled:opacity-30 rounded-xl text-[11px] transition"
                >
                  ◀ Anterior
                </button>
                <span className="text-[11px] text-slate-500 font-semibold">Avanço: {currentIdx + 1} / {flashcards.length}</span>
                <button 
                  onClick={() => {
                    if (currentIdx + 1 < flashcards.length) {
                      setCurrentIdx(currentIdx + 1);
                      setIsFlipped(false);
                    }
                  }}
                  disabled={currentIdx === flashcards.length - 1}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-slate-300 disabled:opacity-30 rounded-xl text-[11px] transition"
                >
                  Seguinte ▶
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Sub-tab 4: AI practice MCQ Quiz */}
      {activeSubTab === 'quiz' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-indigo-950/20 to-surface-container p-4 rounded-xl border border-white/5 space-y-1">
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-wider">
              🎮 Simulado Prático Customizado com IA
            </h3>
            <p className="text-[10px] text-slate-400 leading-normal">
              Teste sua capacidade de responder provas e editais. Responderemos com gabaritos detalhados para cada escolha.
            </p>
          </div>

          <div className="space-y-2">
            <label className="block text-[10px] text-slate-400 font-bold uppercase tracking-wider">Assunto do Simulador:</label>
            <input 
              type="text" 
              value={quizTopic}
              onChange={(e) => setQuizTopic(e.target.value)}
              placeholder="Ex: Derivadas de Calculo, Mecanica Quantica Básica, Economia Monetaria"
              className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2.5 text-xs text-white"
            />
            
            <button 
              onClick={handleGenerateQuiz}
              disabled={quizLoading || !quizTopic.trim()}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 rounded-xl text-white font-semibold text-xs transition active:scale-95 flex items-center justify-center gap-2 shadow"
            >
              {quizLoading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <HelpCircle className="w-4 h-4" />}
              {quizLoading ? 'Construindo Avaliação de Qualidade...' : 'Gerar Simulado Rápido (4 questões)'}
            </button>
          </div>

          {/* Active Quiz Layout Flow */}
          {quizQuestions.length > 0 && !quizFinished && (
            <div className="bg-surface-container border border-white/10 rounded-2xl p-5 space-y-4 animate-scale-up">
              
              <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold uppercase tracking-wider pb-2 border-b border-white/5">
                <span>📝 Pergunta {currentQuestionIdx + 1} de {quizQuestions.length}</span>
                <span className="text-indigo-400">Acertos: {quizScore}</span>
              </div>

              {/* Inquiry */}
              <p className="text-sm font-bold text-white leading-relaxed">{quizQuestions[currentQuestionIdx].question}</p>

              {/* Options lists */}
              <div className="space-y-2.5 pt-2">
                {quizQuestions[currentQuestionIdx].options.map((option, idx) => {
                  let designClass = 'bg-white/2 border-white/5 text-slate-300 hover:bg-white/5 hover:text-white';
                  
                  if (selectedOption === idx) {
                    designClass = 'bg-indigo-950/20 border-indigo-500 text-indigo-300 ring-1 ring-indigo-500/50';
                  }

                  if (optionConfirmed) {
                    const isCorrect = idx === quizQuestions[currentQuestionIdx].answerIndex;
                    const isSelected = idx === selectedOption;
                    
                    if (isCorrect) {
                      designClass = 'bg-emerald-500/10 border-emerald-500/60 text-emerald-300 font-semibold';
                    } else if (isSelected) {
                      designClass = 'bg-rose-500/10 border-rose-500/60 text-rose-300 line-through';
                    } else {
                      designClass = 'bg-white/2 border-white/5 text-slate-500 opacity-40';
                    }
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleOptionSelect(idx)}
                      disabled={optionConfirmed}
                      className={`w-full p-3 text-left text-xs rounded-xl border text-slate-300 transition flex items-start gap-3 ${designClass}`}
                    >
                      <span className="font-bold text-indigo-400 shrink-0">{['A', 'B', 'C', 'D'][idx]}.</span>
                      <span className="leading-snug">{option}</span>
                    </button>
                  );
                })}
              </div>

              {/* Confirmation or explanation view */}
              <div className="pt-2">
                {!optionConfirmed ? (
                  <button
                    onClick={handleConfirmOption}
                    disabled={selectedOption === null}
                    className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-xs font-semibold text-white rounded-xl transition"
                  >
                    Confirmar Resposta
                  </button>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 bg-white/2 rounded-xl border border-white/5 text-xs text-slate-400 space-y-1">
                      <p className="font-bold text-white text-[10px] uppercase tracking-wider flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 text-indigo-400" />
                        Explicação Teórica
                      </p>
                      <p className="leading-relaxed text-[11px] font-sans">{quizQuestions[currentQuestionIdx].explanation}</p>
                    </div>

                    <button
                      onClick={handleNextQuestion}
                      className="w-full py-2 bg-indigo-600 hover:bg-indigo-700 text-xs font-semibold text-white rounded-xl transition flex items-center justify-center gap-1"
                    >
                      {currentQuestionIdx + 1 < quizQuestions.length ? 'Próxima Questão' : 'Ver Resultado Final'}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Finished view */}
          {quizFinished && (
            <div className="bg-surface-container border border-white/10 rounded-2xl p-6 text-center space-y-4 animate-scale-up">
              <div className="w-14 h-14 bg-indigo-500/10 rounded-full flex items-center justify-center mx-auto text-indigo-400">
                <HelpCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white">Simulado Concluído!</h3>
                <p className="text-xs text-slate-400">Parabéns por testar seus conhecimentos e fixar a matéria.</p>
              </div>

              <div className="p-4 bg-white/2 rounded-xl max-w-xs mx-auto border border-white/5">
                <span className="text-[10px] text-slate-500 font-bold uppercase block tracking-wider">Pontuação Gabaritada</span>
                <span className="text-3xl font-extrabold text-white">{quizScore} / {quizQuestions.length}</span>
                <p className="text-[10px] text-slate-400 mt-1">
                  Taxa de aproveitamento: {Math.round((quizScore / quizQuestions.length) * 100)}%
                </p>
              </div>

              <button
                onClick={handleGenerateQuiz}
                className="px-6 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-xs rounded-xl active:scale-95 transition mx-auto block"
              >
                Gerar Novo Simulado
              </button>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
