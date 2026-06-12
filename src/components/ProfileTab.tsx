/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  User, Mail, GraduationCap, Flame, Target, BookOpen, 
  HelpCircle, Sparkles, Key, AlertCircle, Check 
} from 'lucide-react';
import { Profile } from '../types';

interface ProfileTabProps {
  profile: Profile;
  onUpdateProfile: (profile: Profile) => void;
  userEmail?: string;
  isAiAvailable: boolean;
}

export default function ProfileTab({ 
  profile, 
  onUpdateProfile, 
  userEmail = 'estudante@eduflow.com',
  isAiAvailable
}: ProfileTabProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(profile.name);
  const [course, setCourse] = useState(profile.course);
  const [dailyTarget, setDailyTarget] = useState(profile.dailyTarget);
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      ...profile,
      name,
      course,
      dailyTarget: Number(dailyTarget) || 60
    });
    setIsEditing(false);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12 animate-fade-in font-sans text-xs">
      
      {/* Upper Profile Box Grid */}
      <div className="bg-surface-container rounded-2xl border border-white/5 p-6 flex flex-col md:flex-row items-center gap-6 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-32 h-32 bg-indigo-500/5 rounded-full blur-3xl"></div>
        
        {/* Profile Avatar Image matching HTML exact student profile */}
        <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-indigo-500 shrink-0 shadow-lg relative">
          <img 
            alt="Foto do estudante" 
            src="https://lh3.googleusercontent.com/aida-public/AB6AXuCLGiYVojtI0M4mkZKsMQIlgOA-xUL0lisKQJQLSUiEQQ6qgtkRf315H1E7u4zcbPhIu9qWuq6dzIfCIK7bF7F01iBtJkH0ykDTUm_gvHkKVhnLFZoOtYuMR8rS2oGbve9FWmYjYfexwm4s6J3cemGAdRx3Cd0HPuKFDhTu9q6OvsBdxNh38hw0XhvjGutGfGsc1Iqh7Xf153ET1ZQhSuN2e2p5sVhbq7DvmZBNAMbzxoPyV5ZjyCbsgRym-w4G0IsHPIxToPeuuNs"
            className="w-full h-full object-cover" 
          />
        </div>

        {/* Text information or Edit trigger form */}
        {!isEditing ? (
          <div className="flex-1 text-center md:text-left space-y-2">
            <div>
              <h2 className="text-base font-extrabold text-white">{profile.name}</h2>
              <p className="text-slate-400 font-semibold flex items-center justify-center md:justify-start gap-1 mt-0.5">
                <GraduationCap className="w-3.5 h-3.5 text-indigo-400" />
                {profile.course}
              </p>
            </div>

            <div className="flex items-center justify-center md:justify-start gap-3 flex-wrap">
              <span className="text-[10px] text-slate-500 font-bold bg-white/2 border border-white/5 px-2.5 py-1 rounded-lg">
                ✉️ {userEmail}
              </span>
              <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-lg flex items-center gap-1">
                <Flame className="w-3 h-3 fill-current" />
                Streak: {profile.streakDays} dias
              </span>
            </div>

            <div className="pt-2">
              <button 
                onClick={() => setIsEditing(true)}
                className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 font-semibold rounded-lg text-white transition active:scale-95"
              >
                Editar Perfil Acadêmico
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 w-full space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-400 font-bold uppercase tracking-wider">Seu Nome</label>
                <input 
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-white/5 border border-white/5 outline-none font-sans text-xs rounded-xl px-3 py-2 text-white"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-bold uppercase tracking-wider">Curso / Especialidade</label>
                <input 
                  type="text"
                  value={course}
                  onChange={(e) => setCourse(e.target.value)}
                  className="w-full bg-white/5 border border-white/5 outline-none font-sans text-xs rounded-xl px-3 py-2 text-white"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-slate-400 font-bold uppercase tracking-wider">Meta Diária (minutos)</label>
                <input 
                  type="number"
                  value={dailyTarget}
                  onChange={(e) => setDailyTarget(Number(e.target.value) || 60)}
                  className="w-full bg-white/5 border border-white/5 outline-none font-sans text-xs rounded-xl px-3 py-2 text-white"
                  required
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-2 text-[11px] font-semibold">
              <button 
                type="button" 
                onClick={() => setIsEditing(false)}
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
      </div>

      {/* Save Success Alerts */}
      {isSaved && (
        <div className="p-3 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 rounded-xl flex items-center gap-2 animate-scale-up">
          <Check className="w-4 h-4 shrink-0" />
          <span>Perfil acadêmico atualizado com êxito!</span>
        </div>
      )}

      {/* Target Tracker Section */}
      <div className="bg-surface-container rounded-2xl border border-white/5 p-5 space-y-4">
        <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-widest">
          <Target className="w-4 h-4 text-indigo-400" />
          Monitor de Metas Educacionais
        </h3>

        <div className="space-y-3">
          <div className="flex justify-between items-center text-xs">
            <span className="text-slate-400">Tempo Estudado Hoje</span>
            <span className="text-white font-bold">45 min / <span className="text-indigo-400">{profile.dailyTarget} min</span></span>
          </div>
          
          <div className="w-full h-3 bg-white/5 rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full transition-all duration-750 shadow-[0_0_8px_rgba(79,70,229,0.5)]"
              style={{ width: `${Math.min(100, (45 / profile.dailyTarget) * 100)}%` }}
            />
          </div>

          <p className="text-[10px] text-slate-500 leading-normal">
            📚 Você realizou 2 sessões integradas de leitura e resolveu 1 quiz hoje. Falta pouquíssimo para atingir sua meta diária!
          </p>
        </div>
      </div>

      {/* Gemini API Key Configurations Help Instruction Widget */}
      <div className="bg-surface-container rounded-2xl border border-indigo-500/10 p-5 space-y-3 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-2xl"></div>
        
        <h3 className="text-xs font-bold text-white flex items-center gap-1.5 uppercase tracking-widest">
          <Key className="w-4 h-4 text-indigo-400" />
          EduFlow AI & Segredos API
        </h3>

        <div className="space-y-2 leading-relaxed text-slate-300 font-sans text-xs">
          <div className="flex items-center gap-2">
            <span className={`w-2.5 h-2.5 rounded-full ${isAiAvailable ? 'bg-emerald-500' : 'bg-rose-500 animate-pulse'}`}></span>
            <span className="font-bold text-white">
              Status do Motor de IA: {isAiAvailable ? 'Conectado (Chave Ativa)' : 'Inativo (Modo Demo)'}
            </span>
          </div>

          {!isAiAvailable ? (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-xl space-y-1 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Chave de API do Gemini não detectada</p>
                <p className="text-[11px] leading-relaxed text-rose-300/80 mt-0.5">
                  Algumas buscas inteligentes, flashcards e geração de simulados práticos com o EduFlow AI estarão suspensos ou em modo de simulação até que a chave seja configurada.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-xl flex items-start gap-2.5">
              <Check className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Tudo pronto para os estudos!</p>
                <p className="text-[11px] leading-relaxed text-emerald-300/80 mt-0.5">
                  EduFlow AI está interconectado. Sinta-se livre para gerar resumos de slides, quizzes personalizados e conversar com seu tutor virtual a qualquer momento.
                </p>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-slate-500/5 space-y-2">
            <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Como Configurar sua Chave:</span>
            <ol className="list-decimal pl-4 space-y-1.5 text-slate-400 text-[11px]">
              <li>Abra o menu no canto superior do painel AI Studio Build.</li>
              <li>Acesse os <span className="text-white font-semibold">Settings (Configurações) &gt; Secrets (Segredos)</span>.</li>
              <li>Adicione ou valide a chave com o nome <code className="bg-white/5 px-1 py-0.5 rounded text-indigo-300 font-mono">GEMINI_API_KEY</code>.</li>
              <li>As ligações inteligentes do EduFlow passarão a rodar instantaneamente de forma segura pelo servidor!</li>
            </ol>
          </div>
        </div>
      </div>

    </div>
  );
}
