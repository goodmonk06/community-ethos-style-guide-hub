import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { StyleChecker } from '@/lib/style-checker'
import { TextCheckRequestSchema, TextCheckResponse } from '@/lib/types'
import { withErrorHandler } from '@/lib/errors'
import { logger } from '@/lib/logger'
import { metrics, MetricNames } from '@/lib/metrics'
import { eventBus } from '@/lib/events/event-bus'
import crypto from 'crypto'

export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json()
  const { text, guideId, userId, source } = TextCheckRequestSchema.parse(body)

  logger.info('Style check requested', { guideId, userId, source, textLength: text.length })

  const startTime = Date.now()

  // Fetch rules to check against
  let rules
  if (guideId) {
    // Check against specific guide
    rules = await prisma.styleRule.findMany({
      where: { guideId, isEnabled: true },
    })
  } else {
    // Check against all active rules
    rules = await prisma.styleRule.findMany({
      where: { isEnabled: true, guide: { isActive: true } },
    })
  }

  // Run style checking
  const suggestions = StyleChecker.checkText(text, rules)

  const duration = Date.now() - startTime
  metrics.recordTiming(MetricNames.STYLE_CHECK_DURATION, duration, { guideId: guideId || 'all' })
  metrics.incrementCounter(MetricNames.STYLE_CHECK, { guideId: guideId || 'all' })

  // Get guide IDs that were used
  const guideIds = [...new Set(rules.map((r) => r.guideId))]
  const guides = await prisma.styleGuide.findMany({
    where: { id: { in: guideIds } },
    select: { id: true, title: true },
  })

  // Create text hash for deduplication
  const textHash = crypto.createHash('sha256').update(text).digest('hex')

  // Save check history
  const checkHistory = await prisma.checkHistory.create({
    data: {
      guideId: guideId || null,
      userId: userId || null,
      text,
      textHash,
      suggestionsJson: JSON.stringify(suggestions),
      violationCount: suggestions.length,
      source: source || 'api',
    },
  })

  // Save individual violations
  if (suggestions.length > 0) {
    await prisma.ruleViolation.createMany({
      data: suggestions.map((s) => ({
        checkHistoryId: checkHistory.id,
        ruleId: s.ruleId,
        startIndex: s.startIndex,
        endIndex: s.endIndex,
        originalText: s.originalText,
        suggestedText: s.suggestedText || null,
        severity: 'WARNING', // Default severity
      })),
    })

    // Emit event for tracking
    await eventBus.emit({
      type: 'text.checked',
      checkHistoryId: checkHistory.id,
      guideId: guideId || undefined,
      userId: userId || undefined,
      violationCount: suggestions.length,
      source: source || 'api',
      timestamp: new Date(),
    })

    // Track individual violations
    for (const suggestion of suggestions) {
      metrics.incrementCounter(MetricNames.RULE_VIOLATION, {
        ruleType: suggestion.ruleType,
      })
    }
  }

  logger.info('Style check completed', {
    checkHistoryId: checkHistory.id,
    violationCount: suggestions.length,
    duration,
  })

  const response: TextCheckResponse = {
    suggestions,
    checkedAt: new Date().toISOString(),
    guidesUsed: guides.map((g) => `${g.title} (${g.id})`),
  }

  return NextResponse.json(response)
})
