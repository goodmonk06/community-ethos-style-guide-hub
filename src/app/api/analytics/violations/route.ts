import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { withErrorHandler } from '@/lib/errors'

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url)
  const guideId = searchParams.get('guideId')
  const communityId = searchParams.get('communityId')
  const days = parseInt(searchParams.get('days') || '30')

  const startDate = new Date()
  startDate.setDate(startDate.getDate() - days)

  // Get violation statistics
  const violationStats = await prisma.ruleViolation.groupBy({
    by: ['ruleId', 'severity'],
    where: {
      createdAt: { gte: startDate },
      checkHistory: guideId ? { guideId } : communityId ? {
        guide: { communityId }
      } : undefined,
    },
    _count: {
      id: true,
    },
    orderBy: {
      _count: {
        id: 'desc',
      },
    },
  })

  // Get rule details for each violation
  const ruleIds = [...new Set(violationStats.map(v => v.ruleId))]
  const rules = await prisma.styleRule.findMany({
    where: { id: { in: ruleIds } },
    select: {
      id: true,
      ruleType: true,
      guide: {
        select: {
          id: true,
          title: true,
        },
      },
    },
  })

  const ruleMap = new Map(rules.map(r => [r.id, r]))

  const enrichedStats = violationStats.map(stat => ({
    ruleId: stat.ruleId,
    ruleType: ruleMap.get(stat.ruleId)?.ruleType,
    guideTitle: ruleMap.get(stat.ruleId)?.guide.title,
    severity: stat.severity,
    count: stat._count.id,
  }))

  return NextResponse.json({
    stats: enrichedStats,
    period: { days, startDate, endDate: new Date() },
  })
})
