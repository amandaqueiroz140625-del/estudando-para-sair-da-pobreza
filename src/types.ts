/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface Subject {
  id: string;
  name: string;
  description: string;
  topic: string;
  docCount: number;
  completion: number; // 0 - 100
  tag: string; // 'Active' | 'Exam Prep' | 'New' | 'Urgent' | 'Elective'
  icon: string; // lucide icon identifier
  color: 'indigo' | 'emerald' | 'cyan' | 'rose' | 'amber' | 'violet';
}

export interface DocumentFile {
  id: string;
  name: string;
  subjectId: string;
  subjectName: string;
  openedAt: string;
  fileType: 'pdf' | 'docx' | 'sheet' | 'link';
  content?: string; // used for mock reading/AI summarization
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  time: string;
  subjectId?: string;
  completed: boolean;
  type: 'study' | 'exam' | 'assignment';
}

export interface Profile {
  name: string;
  course: string;
  dailyTarget: number; // in minutes
  streakDays: number;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'ai';
  text: string;
  timestamp: string;
}

export interface Flashcard {
  front: string;
  back: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}
