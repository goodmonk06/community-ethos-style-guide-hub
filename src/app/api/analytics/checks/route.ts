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

  // Get check statistics
  const checkStats = await prisma.checkHistory.groupBy({
    by: ['source'],
    where: {
      checkedAt: { gte: startDate },
      guideId: guideId || undefined,
      guide: communityId ? { communityId } : undefined,
    },
    _count: {
      id: true,
    },
    _avg: {
      violationCount: true,
    },
  })

  // Get daily check counts
  const dailyChecks = await prisma.$queryRaw<Array<{ date: string; count: bigint }>>`
    SELECT
      DATE(checked_at) as date,
      COUNT(*) as count
    FROM "CheckHistory"
    WHERE checked_at >= ${startDate}
      ${guideId ? prisma.$queryRaw`AND guide_id = ${guideId}` : prisma.$queryRaw``}
    GROUP BY DATE(checked_at)
    ORDER BY date DESC
  `

  const totalChecks = await prisma.checkHistory.count({
    where: {
      checkedAt: { gte: startDate },
      guideId: guideId || undefined,
      guide: communityId ? { communityId } : undefined,
    },
  })

  const totalViolations = await prisma.ruleViolation.count({
    where: {
      createdAt: { gte: startDate },
      checkHistory: {
        guideId: guideId || undefined,
        guide: communityId ? { communityId } : undefined,
      },
    },
  })

  return NextResponse.json({
    summary: {
      totalChecks,
      totalViolations,
      averageViolationsPerCheck: totalChecks > 0 ? totalViolations / totalChecks : 0,
    },
    bySource: checkStats,
    dailyChecks: dailyChecks.map(d => ({
      date: d.date,
      count: Number(d.count),
    })),
    period: { days, startDate, endDate: new Date() },
  })
})
