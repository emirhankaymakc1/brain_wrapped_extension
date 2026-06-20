import type { AIAnalysis, ChatMessage } from '@/types'
import { ANALYSIS_PROMPT, buildChatPrompt } from '@/prompts'

const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models'

async function callGemini(
  apiKey: string,
  model: string,
  contents: object[],
  systemInstruction?: string
): Promise<string> {
  const url = `${GEMINI_BASE}/${model}:generateContent?key=${apiKey}`

  const body: Record<string, unknown> = { contents }
  if (systemInstruction) {
    body.systemInstruction = { parts: [{ text: systemInstruction }] }
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!response.ok) {
    const err = await response.json().catch(() => ({}))
    throw new Error(err?.error?.message ?? `Gemini API error: ${response.status}`)
  }

  const data = await response.json()
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
}

export async function analyzeHistory(
  apiKey: string,
  model: string,
  compressedData: object,
  languageInstruction: string,
  onProgress?: (step: string) => void
): Promise<AIAnalysis> {
  onProgress?.('Contacting Gemini...')

  const prompt = ANALYSIS_PROMPT(JSON.stringify(compressedData, null, 2), languageInstruction)

  const text = await callGemini(apiKey, model, [
    { role: 'user', parts: [{ text: prompt }] },
  ])

  onProgress?.('Generating Personality...')

  // Extract JSON from response
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('No valid JSON in Gemini response')

  const parsed = JSON.parse(jsonMatch[0]) as AIAnalysis
  return parsed
}

export async function chatWithHistory(
  apiKey: string,
  model: string,
  userMessage: string,
  history: ChatMessage[],
  contextSummary: string,
  languageInstruction: string
): Promise<string> {
  const contents = [
    ...history.map(m => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    })),
    { role: 'user', parts: [{ text: userMessage }] },
  ]

  const system = buildChatPrompt(contextSummary, languageInstruction)

  const text = await callGemini(apiKey, model, contents, system)
  return text
}

export async function validateApiKey(apiKey: string, model: string): Promise<boolean> {
  try {
    await callGemini(apiKey, model, [
      { role: 'user', parts: [{ text: 'Reply with just: OK' }] },
    ])
    return true
  } catch {
    return false
  }
}
