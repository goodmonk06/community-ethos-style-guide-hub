import { z } from 'zod'

// API Request/Response types
export const TextCheckRequestSchema = z.object({
  text: z.string(),
  guideId: z.string().optional(),
  userId: z.string().optional(),
  source: z.string().optional(),
})

export type TextCheckRequest = z.infer<typeof TextCheckRequestSchema>

export interface StyleSuggestion {
  ruleId: string
  ruleType: 'preferred_phrase' | 'avoid_phrase' | 'tone_principle' | 'formatting'
  message: string
  startIndex: number
  endIndex: number
  originalText: string
  suggestedText?: string
  exampleGood?: string
  exampleBad?: string
}

export interface TextCheckResponse {
  suggestions: StyleSuggestion[]
  checkedAt: string
  guidesUsed: string[]
}

// Pattern JSON structures
export interface PreferredPhrasePattern {
  avoid: string | string[]
  prefer: string | string[]
  caseSensitive?: boolean
}

export interface AvoidPhrasePattern {
  phrases: string | string[]
  reason?: string
  caseSensitive?: boolean
}

export interface TonePrinciplePattern {
  principle: string
  keywords?: string[]
  description?: string
}

export interface FormattingPattern {
  pattern: string
  description: string
  flags?: string
}

export type RulePattern =
  | PreferredPhrasePattern
  | AvoidPhrasePattern
  | TonePrinciplePattern
  | FormattingPattern
