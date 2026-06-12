/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Calendar, Clock, CheckCircle2, Circle, Plus, X, 
  BookOpen, Trash2, CalendarRange, Check, AlertCircle 
} from 'lucide-react';
import { CalendarEvent, Subject } from '../types';

interface ScheduleTabProps {
  events: CalendarEvent[];
  subjects: Subject[];
  onAddEvent: (event: Omit<CalendarEvent, 'id'>) => void;
  onToggleEvent: (id: string) => void;
  onDeleteEvent: (id: string) => void;
}

export default function ScheduleTab({ 
  events, 
  subjects, 
  onAddEvent, 
  onToggleEvent,
  onDeleteEvent
}: ScheduleTabProps) {
  const [selectedDate, setSelectedDate] = useState(() => {
    // Current date in YYYY-MM-DD
    const today = new Date();
    return today.toISOString().split('T')[0];
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  // New Event Form states
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('09:00');
  const [eventDate, setEventDate] = useState(selectedDate);
  const [subjectId, setSubjectId] = useState('');
  const [type, setType] = useState<'study' | 'exam' | 'assignment'>('study');

  // Generate days of the current week (Sunday to Saturday) relative to today
  const getWeekDates = () => {
    const today = new Date();
    const currentDay = today.getDay(); // 0 is Sun, 1 is Mon etc.
    const week = [];
    
    for (let i = -currentDay; i < 7 - currentDay; i++) {
      const day = new Date();
      day.setDate(today.getDate() + i);
      const isoString = day.toISOString().split('T')[0];
      
      const weekdays = ['DOM', 'SEG', 'TER', 'QUA', 'QUI', 'SEX', 'SÁB'];
      week.push({
        dateStr: isoString,
        dayNum: day.getDate(),
        dayName: weekdays[day.getDay()],
        isToday: isoString === today.toISOString().split('T')[0]
      });
    }
    return week;
  };

  const weekDays = getWeekDates();

  const handleCreateEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !eventDate) return;

    onAddEvent({
      title,
      date: eventDate,
      time,
      subjectId: subjectId || undefined,
      completed: false,
      type
    });

    setTitle('');
    setTime('09:00');
    setSubjectId('');
    setType('study');
    setIsModalOpen(false);
  };

  // Filter events of the selected date
  const filteredEvents = events.filter(e => e.date === selectedDate);
  
  // Find subject details for an event
  const getSubjectDetails = (subId?: string) => {
    return subjects.find(s => s.id === subId);
  };

  return (
    <div className="space-y-6 animate-fade-in font-sans">
      
      {/* Top Banner Schedule */}
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight">Cronograma de Estudos</h2>
        <p className="text-xs text-slate-400 mt-1">Crie lembretes diários e organize suas sessões de leitura.</p>
      </div>

      {/* Week Calendar Selector */}
      <div className="bg-surface-container rounded-2xl p-4 border border-white/5">
        <div className="flex justify-between items-center mb-3">
          <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-widest flex items-center gap-1.5">
            <CalendarRange className="w-4 h-4" />
            Visão Semanal
          </span>
          <span className="text-xs font-semibold text-white">
            {new Date(selectedDate).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
          </span>
        </div>

        {/* Layout list of Week Days slider */}
        <div className="grid grid-cols-7 gap-1.5">
          {weekDays.map(day => {
            const isSelected = day.dateStr === selectedDate;
            const hasEvent = events.some(e => e.date === day.dateStr);
            
            return (
              <button
                key={day.dateStr}
                onClick={() => setSelectedDate(day.dateStr)}
                className={`py-2 rounded-xl flex flex-col items-center justify-between transition relative ${
                  isSelected 
                    ? 'bg-indigo-600 text-white shadow shadow-indigo-600/30' 
                    : 'bg-white/2 text-slate-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span className="text-[9px] font-bold tracking-widest">{day.dayName}</span>
                <span className="text-xs font-black mt-1 leading-none">{day.dayNum}</span>
                
                {/* Visual day selection event indicator dots */}
                {hasEvent && (
                  <span className={`w-1 h-1 rounded-full absolute bottom-1.5 ${isSelected ? 'bg-white' : 'bg-indigo-400'}`}></span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Agenda/List of Events matching selectedDay */}
      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Cronograma do Dia</h3>
          <button 
            onClick={() => {
              setEventDate(selectedDate);
              setIsModalOpen(true);
            }}
            className="text-xs font-semibold bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg flex items-center gap-1 active:scale-95 transition"
          >
            <Plus className="w-3.5 h-3.5" />
            Agendar Sessão
          </button>
        </div>

        {filteredEvents.length === 0 ? (
          <div className="text-center py-12 bg-white/1 border border-dashed border-white/5 rounded-2xl text-slate-500 text-xs">
            <Calendar className="w-10 h-10 mx-auto opacity-30 mb-2" />
            Sem compromissos ou revisões registradas para este dia.<br/>
            Adicione uma meta utilizando o botão acima.
          </div>
        ) : (
          <div className="space-y-2">
            {filteredEvents.sort((a,b) => a.time.localeCompare(b.time)).map(ev => {
              const sub = getSubjectDetails(ev.subjectId);
              
              const typeLabel = 
                ev.type === 'exam' ? 'Prova' :
                ev.type === 'assignment' ? 'Entrega' : 'Meta de Foco';

              const typeBadgeColor = 
                ev.type === 'exam' ? 'bg-rose-500/10 text-rose-300' :
                ev.type === 'assignment' ? 'bg-amber-500/10 text-amber-300' : 'bg-indigo-500/10 text-indigo-300';

              return (
                <div 
                  key={ev.id}
                  className={`p-3.5 rounded-xl border flex items-center justify-between transition ${
                    ev.completed 
                      ? 'bg-white/2 border-white/5 opacity-55' 
                      : 'bg-surface-container border-white/5 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => onToggleEvent(ev.id)}
                      className={`p-1 rounded-full transition ${ev.completed ? 'text-emerald-400' : 'text-slate-500 hover:text-white'}`}
                    >
                      {ev.completed ? (
                        <CheckCircle2 className="w-5 h-5 fill-emerald-500/10" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>
                    
                    <div>
                      <h4 className={`text-xs font-bold leading-none ${ev.completed ? 'line-through text-slate-500' : 'text-white'}`}>
                        {ev.title}
                      </h4>
                      <div className="flex items-center gap-1.5 mt-2 flex-wrap">
                        <span className="text-[9px] text-slate-500 font-bold flex items-center gap-0.5 uppercase">
                          <Clock className="w-2.5 h-2.5" />
                          {ev.time}
                        </span>
                        
                        <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${typeBadgeColor}`}>
                          {typeLabel}
                        </span>

                        {sub && (
                          <span className="text-[9px] text-indigo-400 bg-indigo-500/10 px-1.5 py-0.5 rounded font-black uppercase">
                            🎓 {sub.name}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button 
                    onClick={() => onDeleteEvent(ev.id)}
                    className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-white/5 rounded-lg transition"
                    title="Excluir"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Calendar Event Overlay Screen Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-surface-container-high border border-white/10 w-full max-w-md rounded-2xl shadow-xl overflow-hidden animate-scale-up">
            <div className="p-5 border-b border-white/5 flex justify-between items-center bg-indigo-950/20">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Calendar className="w-4 h-4 text-indigo-400" />
                Agendar Novo Compromisso
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-white/5 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateEvent} className="p-5 space-y-4 font-sans text-xs">
              <div className="space-y-1">
                <label className="block text-slate-400 font-bold uppercase tracking-wider">Título da Atividade</label>
                <input 
                  type="text" 
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Ex: Resolver exercícios de Integrais, Estudar Relatividade" 
                  required
                  className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2.5 text-white placeholder-slate-600 focus:border-indigo-500/50 text-[11px]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-bold uppercase tracking-wider">Data</label>
                  <input 
                    type="date" 
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2 text-white text-[11px]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-bold uppercase tracking-wider">Horário</label>
                  <input 
                    type="time" 
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    required
                    className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-3 py-2 text-white text-[11px]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-bold uppercase tracking-wider">Tipo de Evento</label>
                  <select 
                    value={type}
                    onChange={(e) => setType(e.target.value as any)}
                    className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-2 py-2 text-white font-sans text-[11px]"
                  >
                    <option value="study" className="bg-surface-container">Meta de Foco (Estudo)</option>
                    <option value="exam" className="bg-surface-container">Prova / Exame</option>
                    <option value="assignment" className="bg-surface-container">Trabalho / Entrega</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-bold uppercase tracking-wider">Vincular Disciplina</label>
                  <select 
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 outline-none rounded-xl px-2 py-2 text-white font-sans text-[11px]"
                  >
                    <option value="" className="bg-surface-container">Nenhuma</option>
                    {subjects.map(sub => (
                      <option key={sub.id} value={sub.id} className="bg-surface-container">{sub.name}</option>
                    ))}
                  </select>
                </div>
              </div>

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
                  Agendar Compromisso
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
