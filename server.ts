/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy Initialization of the GoogleGenAI instance to avoid crashes when API key is missing
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is not defined in the environment secrets.');
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Check if Gemini is available
app.get('/api/ai/status', (req, res) => {
  const isAvailable = !!process.env.GEMINI_API_KEY;
  res.json({ available: isAvailable });
});

// API endpoint: AI Study Tutor Chat
app.post('/api/ai/chat', async (req, res) => {
  const { messages, contextSubject } = req.body;
  
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'Uma lista de mensagens é obrigatória.' });
  }

  try {
    const ai = getGeminiClient();
    const systemInstruction = `Você é o EduFlow AI, um tutor acadêmico genial, prestativo e motivador integrado ao aplicativo de materiais e progresso de estudo EduFlow.
Sua missão é responder dúvidas acadêmicas, sugerir métodos de estudo eficientes, criar analogias simples e incentivar o estudante.
Mantenha um tom otimista, focado, instrutivo e didático.
Sempre que pertinente, relacione com o assunto ativo nos estudos do aluno: ${contextSubject || 'Geral'}.
Responda com formatação Markdown limpa e amigável em português do Brasil.`;

    // Map messages history to Gemini SDK structure
    // We can use single call generateContent with recent history or chats
    // Let's formulate standard contents where historical logs are combined
    const promptParts = messages.map(m => `${m.sender === 'user' ? 'Estudante' : 'EduFlow AI'}: ${m.text}`).join('\n');
    const finalPrompt = `${promptParts}\nEduFlow AI:`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: finalPrompt,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || 'Desculpe, não consegui formular uma resposta neste momento.';
    res.json({ text: reply.trim() });
  } catch (error: any) {
    console.error('Erro no EduFlow AI Chat:', error);
    res.status(500).json({ 
      error: 'Não foi possível conectar ao EduFlow AI.',
      details: error.message || 'Chave de API ausente ou inválida.'
    });
  }
});

// API endpoint: Generate Detailed study summary
app.post('/api/ai/summarize', async (req, res) => {
  const { topic, subjectName, duration = 'médio' } = req.body;

  if (!topic) {
    return res.status(400).json({ error: 'O tema ou texto do documento é obrigatório.' });
  }

  try {
    const ai = getGeminiClient();
    const systemInstruction = 'Você é um assistente acadêmico especialista em sintetizar materiais educativos de forma ultra estruturada, pedagógica e visualmente atraente.';
    const prompt = `Crie um resumo de estudos completo sobre o tópico ou assunto: "${topic}".
Este tópico faz parte da disciplina de "${subjectName || 'Estudos Gerais'}".
O resumo de estudos deve ser ${duration === 'longo' ? 'altamente aprofundado e detalhado' : 'sucinto e focado nos tópicos cruciais'}.
Inclua:
1. 💡 **Ideia Principal**: Resumo executivo em 2-3 frases de alto impacto.
2. 🔑 **Conceitos Chave**: Lista com termos técnicos em negrito seguidos por definições claras.
3. 🗺️ **Pontos de Destaque**: Explicação estruturada dos conceitos vitais (fórmulas, regras, fatos históricos ou lógicos).
4. 🧠 **Dica de Memorização**: Use uma técnica mnemônica, analogia do mundo real ou pergunta de reflexão rápida para ajudar a fixar a matéria.

Estruture inteiramente em português, com seções Markdown elegantes, espaços generosos e divisores para máxima clareza.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3,
      },
    });

    res.json({ summary: response.text });
  } catch (error: any) {
    console.error('Erro no AI Summarizer:', error);
    res.status(500).json({ 
      error: 'Falha ao gerar resumo inteligente.',
      details: error.message
    });
  }
});

// API endpoint: Generate Flashcards
app.post('/api/ai/flashcards', async (req, res) => {
  const { topic, subjectName } = req.body;

  if (!topic) {
    return res.status(400).json({ error: 'O tópico é obrigatório para os flashcards.' });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `Gere exatamente 5 cartões de estudo (flashcards) com perguntas e respostas eficientes sobre o tema "${topic}" da disciplina de "${subjectName || 'Estudos'}" para revisão de provas.
Cada cartão deve conter uma pergunta envolvente, curta e instigante na frente (front) e a resposta correspondente simplificada no verso (back).
Retorne os resultados em português do Brasil no formato JSON especificado.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          description: 'Lista de cartões de memorização contendo pergunta/frente e resposta/verso.',
          items: {
            type: Type.OBJECT,
            properties: {
              front: {
                type: Type.STRING,
                description: 'Pergunta ou termo a ser memorizado na frente do cartão.'
              },
              back: {
                type: Type.STRING,
                description: 'A resposta correta ou definição detalhada no verso.'
              }
            },
            required: ['front', 'back']
          }
        },
        temperature: 0.5,
      }
    });

    const flashcards = JSON.parse(response.text || '[]');
    res.json({ flashcards });
  } catch (error: any) {
    console.error('Erro no AI Flashcards:', error);
    res.status(500).json({ 
      error: 'Falha ao gerar flashcards automáticos de memorização.',
      details: error.message
    });
  }
});

// API endpoint: Generate Practice Quiz
app.post('/api/ai/quiz', async (req, res) => {
  const { topic, subjectName } = req.body;

  if (!topic) {
    return res.status(400).json({ error: 'O tópico é obrigatório para gerar o simulado.' });
  }

  try {
    const ai = getGeminiClient();
    const prompt = `Crie um mini-simulado com exatamente 4 questões de múltipla escolha originais sobre o assunto "${topic}" (Disciplina: "${subjectName || 'Geral'}").
Cada pergunta deve conter o enunciado da pergunta, exatamente 4 opções de respostas (A, B, C, D) como strings, o índice numérico correspondente à resposta correta (0 a 3) e uma rápida explicação instrutiva sobre o porquê daquela opção ser a correta.
Retorne os dados em português no formato JSON especificado.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          description: 'Array de 4 questões prontas de múltipla escolha para simulado.',
          items: {
            type: Type.OBJECT,
            properties: {
              question: {
                type: Type.STRING,
                description: 'Enunciado detalhado e instigante da pergunta acadêmica.'
              },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: 'Exatamente 4 opções de resposta para escolha única.'
              },
              answerIndex: {
                type: Type.INTEGER,
                description: 'O índice numérico (0, 1, 2 ou 3) da resposta certa dentro do array.'
              },
              explanation: {
                type: Type.STRING,
                description: 'Rápida justificativa gabaritada com dicas didáticas de fixação.'
              }
            },
            required: ['question', 'options', 'answerIndex', 'explanation']
          }
        },
        temperature: 0.6,
      }
    });

    const quiz = JSON.parse(response.text || '[]');
    res.json({ quiz });
  } catch (error: any) {
    console.error('Erro no AI Quiz:', error);
    res.status(500).json({ 
      error: 'Falha ao gerar o Quiz simulado do EduFlow AI.',
      details: error.message
    });
  }
});

// Start integration with Vite dev server or production assets
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`EduFlow active on http://0.0.0.0:${PORT}`);
  });
}

startServer();
