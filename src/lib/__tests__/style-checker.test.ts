import { StyleChecker } from '../style-checker'
import { StyleRule } from '@prisma/client'

describe('StyleChecker', () => {
  describe('avoid_phrase rule', () => {
    it('should detect avoided phrases', () => {
      const rule: StyleRule = {
        id: 'test-1',
        guideId: 'guide-1',
        ruleType: 'avoid_phrase',
        patternJson: JSON.stringify({
          phrases: ['guys', 'hey guys'],
          reason: 'Use gender-neutral alternatives',
          caseSensitive: false,
        }),
        exampleGoodMarkdown: 'Hey everyone!',
        exampleBadMarkdown: 'Hey guys!',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const text = 'Hey guys, welcome to the community!'
      const suggestions = StyleChecker.checkText(text, [rule])

      expect(suggestions).toHaveLength(1)
      expect(suggestions[0].ruleType).toBe('avoid_phrase')
      expect(suggestions[0].originalText).toBe('guys')
      expect(suggestions[0].message).toContain('gender-neutral')
    })
  })

  describe('preferred_phrase rule', () => {
    it('should suggest preferred alternatives', () => {
      const rule: StyleRule = {
        id: 'test-2',
        guideId: 'guide-1',
        ruleType: 'preferred_phrase',
        patternJson: JSON.stringify({
          avoid: ['whitelist', 'blacklist'],
          prefer: ['allowlist', 'denylist'],
          caseSensitive: false,
        }),
        exampleGoodMarkdown: 'Add to allowlist',
        exampleBadMarkdown: 'Add to whitelist',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const text = 'Add the domain to the whitelist'
      const suggestions = StyleChecker.checkText(text, [rule])

      expect(suggestions).toHaveLength(1)
      expect(suggestions[0].ruleType).toBe('preferred_phrase')
      expect(suggestions[0].originalText).toBe('whitelist')
      expect(suggestions[0].suggestedText).toContain('allowlist')
    })
  })

  describe('formatting rule', () => {
    it('should detect formatting issues', () => {
      const rule: StyleRule = {
        id: 'test-3',
        guideId: 'guide-1',
        ruleType: 'formatting',
        patternJson: JSON.stringify({
          pattern: '\\b[A-Z]{2,}\\b',
          description: 'Avoid excessive ALL CAPS',
          flags: 'g',
        }),
        exampleGoodMarkdown: 'This is important',
        exampleBadMarkdown: 'THIS IS IMPORTANT',
        createdAt: new Date(),
        updatedAt: new Date(),
      }

      const text = 'THIS IS VERY IMPORTANT!'
      const suggestions = StyleChecker.checkText(text, [rule])

      expect(suggestions.length).toBeGreaterThan(0)
      expect(suggestions[0].ruleType).toBe('formatting')
    })
  })

  describe('multiple rules', () => {
    it('should apply multiple rules and sort suggestions', () => {
      const rules: StyleRule[] = [
        {
          id: 'test-1',
          guideId: 'guide-1',
          ruleType: 'avoid_phrase',
          patternJson: JSON.stringify({
            phrases: ['guys'],
            reason: 'Use gender-neutral',
            caseSensitive: false,
          }),
          exampleGoodMarkdown: null,
          exampleBadMarkdown: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: 'test-2',
          guideId: 'guide-1',
          ruleType: 'preferred_phrase',
          patternJson: JSON.stringify({
            avoid: ['just'],
            prefer: 'Remove minimizing words',
            caseSensitive: false,
          }),
          exampleGoodMarkdown: null,
          exampleBadMarkdown: null,
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ]

      const text = 'Hey guys, just click here'
      const suggestions = StyleChecker.checkText(text, rules)

      expect(suggestions).toHaveLength(2)
      // Suggestions should be sorted by position
      expect(suggestions[0].startIndex).toBeLessThan(suggestions[1].startIndex)
    })
  })
})
