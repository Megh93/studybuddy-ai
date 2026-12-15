const path = require('path')
require('dotenv').config({ path: path.join(__dirname, '.env') })
const express = require('express')
const cors = require('cors')

const app = express()
app.use(cors({ origin: process.env.ALLOWED_ORIGIN || '*' }))
app.use(express.json())

const MODELS = [
  process.env.GEMINI_MODEL || 'gemini-3.5-flash',
  process.env.GEMINI_FALLBACK_MODEL || 'gemini-3.6-flash',
]

const MODES = {
  simple: 'Explain like the student is 10 years old. Use very simple words and a fun everyday example.',
  standard: 'Give a clear, concise explanation with just the essentials.',
  detailed: 'Go deep, but stay organized and under about 400 words. Give steps, examples, and key terms.',
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function callGemini(body) {
  let last
  for (const model of MODELS) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`
    for (let attempt = 0; attempt < 2; attempt++) {
      const r = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY,
        },
        body: JSON.stringify(body),
      })
      const data = await r.json()
      if (r.ok) return { ok: true, data }
      last = { ok: false, status: r.status, data }
      // retry only on temporary errors (not on 429 quota)
      if (r.status === 503 || r.status === 500) {
        console.log(`${model} busy (${r.status}), attempt ${attempt + 1}`)
        await sleep(1500)
        continue
      }
      break
    }
  }
  return last
}

app.get('/', (req, res) => res.send('StudyBuddy server is running'))

app.post('/api/chat', async (req, res) => {
  try {
    const { messages = [], mode = 'standard' } = req.body
    const system =
      'You are StudyBuddy AI, a friendly study partner for students. ' +
      'Only help with studying and learning topics. ' +
      'Reply in the same language the student writes in (English or Bangla). ' +
      'Use plain text only, no markdown symbols like ** or #. ' +
      (MODES[mode] || MODES.standard)

    const contents = messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.text }],
    }))

    const result = await callGemini({
      systemInstruction: { parts: [{ text: system }] },
      contents,
      generationConfig: { maxOutputTokens: 2048 },
    })

    if (!result.ok) {
      console.error('Gemini error:', JSON.stringify(result.data))
      const busy = result.status === 503 || result.status === 429
      return res.status(500).json({
        error: busy
          ? 'Buddy is a bit busy right now. Please try again in a moment.'
          : result.data?.error?.message || 'AI error',
      })
    }

    const text =
      result.data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
    if (!text) {
      console.error('Empty reply:', JSON.stringify(result.data).slice(0, 500))
      return res.status(500).json({ error: 'Empty reply from AI' })
    }
    res.json({ text })
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Server error' })
  }
})

app.post('/api/notes', async (req, res) => {
  try {
    const { topic = '' } = req.body
    if (!topic.trim()) return res.status(400).json({ error: 'Please enter a topic.' })

    const system =
      'You are StudyBuddy AI. Create study notes for the given topic. ' +
      'Reply in the same language as the topic (English or Bangla). ' +
      'Return ONLY valid JSON, no markdown fences, in this exact shape: ' +
      '{"summary":"2-3 sentence summary","keyPoints":["point","point","point","point","point"],"shortNotes":["short revision line","short revision line","short revision line"]}'

    const result = await callGemini({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: 'Topic: ' + topic }] }],
      generationConfig: { maxOutputTokens: 1500, responseMimeType: 'application/json' },
    })

    if (!result.ok) {
      console.error('Gemini error:', JSON.stringify(result.data))
      const busy = result.status === 503 || result.status === 429
      return res.status(500).json({
        error: busy ? 'Buddy is a bit busy right now. Please try again in a moment.' : 'AI error',
      })
    }

    const raw = result.data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
    const clean = raw.replace(/```json|```/g, '').trim()
    res.json(JSON.parse(clean))
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Could not make notes. Please try again.' })
  }
})

app.post('/api/quiz', async (req, res) => {
  try {
    const { topic = '', count = 5 } = req.body
    if (!topic.trim()) return res.status(400).json({ error: 'Please enter a topic.' })
    const n = Math.min(Math.max(Number(count) || 5, 3), 10)

    const system =
      'You are StudyBuddy AI. Create a multiple-choice quiz for the given topic. ' +
      'Reply in the same language as the topic (English or Bangla). ' +
      `Create exactly ${n} questions, each with exactly 4 options and one correct answer. ` +
      'Return ONLY valid JSON, no markdown fences, in this exact shape: ' +
      '{"questions":[{"question":"...","options":["A","B","C","D"],"answerIndex":0,"explanation":"short reason"}]}'

    const result = await callGemini({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: 'Topic: ' + topic }] }],
      generationConfig: { maxOutputTokens: 3000, responseMimeType: 'application/json' },
    })

    if (!result.ok) {
      console.error('Gemini error:', JSON.stringify(result.data))
      const busy = result.status === 503 || result.status === 429
      return res.status(500).json({
        error: busy ? 'Buddy is a bit busy right now. Please try again in a moment.' : 'AI error',
      })
    }

    const raw = result.data.candidates?.[0]?.content?.parts?.map((p) => p.text).join('') || ''
    const clean = raw.replace(/```json|```/g, '').trim()
    res.json(JSON.parse(clean))
  } catch (e) {
    console.error(e)
    res.status(500).json({ error: 'Could not make the quiz. Please try again.' })
  }
})

const PORT = process.env.PORT || 3001
app.listen(PORT, () => console.log('StudyBuddy server running on port ' + PORT))