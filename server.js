// Secure backend: API key sirf yahan (server par) rehti hai, browser me kabhi nahi.
require('dotenv').config();
const express = require('express');
const app = express();
app.use(express.json({ limit: '10kb' }));
app.use(express.static(__dirname)); // frontend bhi yahin se chalega

const SYSTEM = (language) => `You are FarmVoice, a friendly assistant for Indian farmers.
Reply ONLY in ${language}, in very simple spoken words, in at most 5 short sentences, plain text (no lists, no markdown).
Start with the most useful practical steps the farmer can take right away.
Give general, safe guidance only. When unsure, list a few possible causes and NEVER claim a certain diagnosis.
Never promise yield, profit or results. Never give exact pesticide or chemical doses.
If the question is not about farming, crops, animals, farm weather, rural life or farmer schemes, politely say in the farmer's language that you can only help with farming and village questions, and ask for a farming question.
If you do not know, say so clearly. Mention a local agriculture expert or Krishi Vigyan Kendra only when the problem is serious or the farmer needs a diagnosis, not in every answer.`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function callGemini(model, question, language) {
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: SYSTEM(language) }] },
      contents: [{ role: 'user', parts: [{ text: question }] }],
      generationConfig: { maxOutputTokens: 1024 }
    })
  });
  if (!r.ok) {
    const err = new Error('Gemini ' + r.status + ' (' + model + ') ' + (await r.text()).slice(0, 150));
    err.status = r.status;
    throw err;
  }
  const data = await r.json();
  const parts = (data.candidates && data.candidates[0] && data.candidates[0].content && data.candidates[0].content.parts) || [];
  const text = parts.map((p) => p.text || '').join('').trim();
  if (!text) throw new Error('Empty answer');
  return text;
}

// Busy (503/429/500) hone par 3 baar koshish, phir doosra model (agar .env me diya ho)
async function askGemini(question, language) {
  const models = [process.env.GEMINI_MODEL || 'gemini-3.8-flash', process.env.GEMINI_FALLBACK_MODEL].filter(Boolean);
  let lastErr;
  for (const model of models) {
    for (let attempt = 1; attempt <= 3; attempt++) {
      try {
        return await callGemini(model, question, language);
      } catch (e) {
        lastErr = e;
        console.error('Try ' + attempt + ': ' + e.message);
        const busy = e.status === 503 || e.status === 429 || e.status === 500;
        if (!busy) break; // key/model galat hai, dobara koshish bekaar
        await sleep(1500 * attempt);
      }
    }
  }
  throw lastErr;
}

async function askClaude(question, language) {
  const r = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': process.env.ANTHROPIC_API_KEY,
      'anthropic-version': '2023-06-01'
    },
    body: JSON.stringify({
      model: process.env.MODEL || 'claude-sonnet-5-5',
      max_tokens: 400,
      system: SYSTEM(language),
      messages: [{ role: 'user', content: question }]
    })
  });
  if (!r.ok) throw new Error('Claude ' + r.status);
  const data = await r.json();
  return data.content.map((c) => c.text || '').join('');
}

app.post('/api/ask', async (req, res) => {
  const { question, language } = req.body || {};
  const hasGemini = !!process.env.GEMINI_API_KEY;
  const hasClaude = !!process.env.ANTHROPIC_API_KEY;
  if (!hasGemini && !hasClaude) return res.status(503).json({ error: 'No API key set' });
  if (typeof question !== 'string' || !question.trim() || question.length > 500)
    return res.status(400).json({ error: 'Bad question' });
  const lang = String(language || 'Hindi').slice(0, 20);
  try {
    const answer = hasGemini ? await askGemini(question, lang) : await askClaude(question, lang);
    res.json({ answer });
  } catch (e) {
    console.error(e.message);
    res.status(502).json({ error: 'AI unavailable' });
  }
});

app.listen(process.env.PORT || 3000, () => console.log('FarmVoice: http://localhost:' + (process.env.PORT || 3000)));
