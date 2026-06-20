import type { Settings, AnalysisResult, ChatSession } from '@/types'

const KEYS = {
  SETTINGS: 'bhi_settings',
  LAST_ANALYSIS: 'bhi_last_analysis',
  CHAT_SESSION: 'bhi_chat_session',
}

export const storage = {
  async getSettings(): Promise<Settings | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get(KEYS.SETTINGS, (result) => {
        resolve(result[KEYS.SETTINGS] ?? null)
      })
    })
  },

  async saveSettings(settings: Settings): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [KEYS.SETTINGS]: settings }, resolve)
    })
  },

  async getApiKey(): Promise<string | null> {
    const settings = await this.getSettings()
    return settings?.geminiApiKey ?? null
  },

  async getModel(): Promise<string> {
    const settings = await this.getSettings()
    return settings?.model ?? 'gemini-2.5-flash'
  },

  async getLastAnalysis(): Promise<AnalysisResult | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get(KEYS.LAST_ANALYSIS, (result) => {
        resolve(result[KEYS.LAST_ANALYSIS] ?? null)
      })
    })
  },

  async saveAnalysis(analysis: AnalysisResult): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [KEYS.LAST_ANALYSIS]: analysis }, resolve)
    })
  },

  async getChatSession(): Promise<ChatSession | null> {
    return new Promise((resolve) => {
      chrome.storage.local.get(KEYS.CHAT_SESSION, (result) => {
        resolve(result[KEYS.CHAT_SESSION] ?? null)
      })
    })
  },

  async saveChatSession(session: ChatSession): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.set({ [KEYS.CHAT_SESSION]: session }, resolve)
    })
  },

  async clearChatSession(): Promise<void> {
    return new Promise((resolve) => {
      chrome.storage.local.remove(KEYS.CHAT_SESSION, resolve)
    })
  },
}
