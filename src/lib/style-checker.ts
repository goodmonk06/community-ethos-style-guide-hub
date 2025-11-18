import { StyleRule } from '@prisma/client'
import {
  StyleSuggestion,
  PreferredPhrasePattern,
  AvoidPhrasePattern,
  TonePrinciplePattern,
  FormattingPattern,
} from './types'

export class StyleChecker {
  /**
   * Check text against a set of style rules
   */
  static checkText(text: string, rules: StyleRule[]): StyleSuggestion[] {
    const suggestions: StyleSuggestion[] = []

    for (const rule of rules) {
      try {
        const pattern = JSON.parse(rule.patternJson)
        const ruleSuggestions = this.checkRule(text, rule, pattern)
        suggestions.push(...ruleSuggestions)
      } catch (error) {
        console.error(`Error checking rule ${rule.id}:`, error)
      }
    }

    // Sort suggestions by position in text
    return suggestions.sort((a, b) => a.startIndex - b.startIndex)
  }

  private static checkRule(
    text: string,
    rule: StyleRule,
    pattern: any
  ): StyleSuggestion[] {
    switch (rule.ruleType) {
      case 'preferred_phrase':
        return this.checkPreferredPhrase(text, rule, pattern as PreferredPhrasePattern)
      case 'avoid_phrase':
        return this.checkAvoidPhrase(text, rule, pattern as AvoidPhrasePattern)
      case 'tone_principle':
        return this.checkTonePrinciple(text, rule, pattern as TonePrinciplePattern)
      case 'formatting':
        return this.checkFormatting(text, rule, pattern as FormattingPattern)
      default:
        return []
    }
  }

  private static checkPreferredPhrase(
    text: string,
    rule: StyleRule,
    pattern: PreferredPhrasePattern
  ): StyleSuggestion[] {
    const suggestions: StyleSuggestion[] = []
    const avoidPhrases = Array.isArray(pattern.avoid) ? pattern.avoid : [pattern.avoid]
    const preferText = Array.isArray(pattern.prefer) ? pattern.prefer.join(' or ') : pattern.prefer

    for (const phrase of avoidPhrases) {
      const flags = pattern.caseSensitive ? 'g' : 'gi'
      const regex = new RegExp(`\\b${this.escapeRegex(phrase)}\\b`, flags)
      let match

      while ((match = regex.exec(text)) !== null) {
        suggestions.push({
          ruleId: rule.id,
          ruleType: 'preferred_phrase',
          message: `Consider using "${preferText}" instead of "${phrase}"`,
          startIndex: match.index,
          endIndex: match.index + match[0].length,
          originalText: match[0],
          suggestedText: preferText,
          exampleGood: rule.exampleGoodMarkdown || undefined,
          exampleBad: rule.exampleBadMarkdown || undefined,
        })
      }
    }

    return suggestions
  }

  private static checkAvoidPhrase(
    text: string,
    rule: StyleRule,
    pattern: AvoidPhrasePattern
  ): StyleSuggestion[] {
    const suggestions: StyleSuggestion[] = []
    const phrases = Array.isArray(pattern.phrases) ? pattern.phrases : [pattern.phrases]

    for (const phrase of phrases) {
      const flags = pattern.caseSensitive ? 'g' : 'gi'
      const regex = new RegExp(`\\b${this.escapeRegex(phrase)}\\b`, flags)
      let match

      while ((match = regex.exec(text)) !== null) {
        suggestions.push({
          ruleId: rule.id,
          ruleType: 'avoid_phrase',
          message: pattern.reason || `Avoid using "${phrase}"`,
          startIndex: match.index,
          endIndex: match.index + match[0].length,
          originalText: match[0],
          exampleGood: rule.exampleGoodMarkdown || undefined,
          exampleBad: rule.exampleBadMarkdown || undefined,
        })
      }
    }

    return suggestions
  }

  private static checkTonePrinciple(
    text: string,
    rule: StyleRule,
    pattern: TonePrinciplePattern
  ): StyleSuggestion[] {
    const suggestions: StyleSuggestion[] = []

    if (!pattern.keywords || pattern.keywords.length === 0) {
      return suggestions
    }

    for (const keyword of pattern.keywords) {
      const regex = new RegExp(`\\b${this.escapeRegex(keyword)}\\b`, 'gi')
      let match

      while ((match = regex.exec(text)) !== null) {
        suggestions.push({
          ruleId: rule.id,
          ruleType: 'tone_principle',
          message: `Consider: ${pattern.principle}`,
          startIndex: match.index,
          endIndex: match.index + match[0].length,
          originalText: match[0],
          exampleGood: rule.exampleGoodMarkdown || undefined,
          exampleBad: rule.exampleBadMarkdown || undefined,
        })
      }
    }

    return suggestions
  }

  private static checkFormatting(
    text: string,
    rule: StyleRule,
    pattern: FormattingPattern
  ): StyleSuggestion[] {
    const suggestions: StyleSuggestion[] = []

    try {
      const regex = new RegExp(pattern.pattern, pattern.flags || 'g')
      let match

      while ((match = regex.exec(text)) !== null) {
        suggestions.push({
          ruleId: rule.id,
          ruleType: 'formatting',
          message: pattern.description,
          startIndex: match.index,
          endIndex: match.index + match[0].length,
          originalText: match[0],
          exampleGood: rule.exampleGoodMarkdown || undefined,
          exampleBad: rule.exampleBadMarkdown || undefined,
        })
      }
    } catch (error) {
      console.error('Invalid regex pattern:', pattern.pattern, error)
    }

    return suggestions
  }

  private static escapeRegex(str: string): string {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }
}
