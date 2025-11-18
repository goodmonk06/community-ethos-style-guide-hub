import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { StyleChecker } from '@/lib/style-checker'
import { TextCheckRequestSchema, TextCheckResponse } from '@/lib/types'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { text, guideId } = TextCheckRequestSchema.parse(body)

    // Fetch rules to check against
    let rules
    if (guideId) {
      // Check against specific guide
      rules = await prisma.styleRule.findMany({
        where: { guideId },
      })
    } else {
      // Check against all rules
      rules = await prisma.styleRule.findMany()
    }

    // Run style checking
    const suggestions = StyleChecker.checkText(text, rules)

    // Get guide IDs that were used
    const guideIds = [...new Set(rules.map((r) => r.guideId))]
    const guides = await prisma.styleGuide.findMany({
      where: { id: { in: guideIds } },
      select: { id: true, title: true },
    })

    const response: TextCheckResponse = {
      suggestions,
      checkedAt: new Date().toISOString(),
      guidesUsed: guides.map((g) => `${g.title} (${g.id})`),
    }

    return NextResponse.json(response)
  } catch (error) {
    console.error('Style check error:', error)
    return NextResponse.json(
      { error: 'Failed to check text', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    )
  }
}
