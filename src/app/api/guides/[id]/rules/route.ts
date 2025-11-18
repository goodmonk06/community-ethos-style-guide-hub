import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const CreateRuleSchema = z.object({
  ruleType: z.enum(['preferred_phrase', 'avoid_phrase', 'tone_principle', 'formatting']),
  patternJson: z.string(),
  exampleGoodMarkdown: z.string().optional(),
  exampleBadMarkdown: z.string().optional(),
})

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = CreateRuleSchema.parse(body)

    // Validate that patternJson is valid JSON
    try {
      JSON.parse(data.patternJson)
    } catch {
      return NextResponse.json(
        { error: 'patternJson must be valid JSON' },
        { status: 400 }
      )
    }

    const rule = await prisma.styleRule.create({
      data: {
        ...data,
        guideId: params.id,
      },
    })

    return NextResponse.json(rule, { status: 201 })
  } catch (error) {
    console.error('Failed to create rule:', error)
    return NextResponse.json(
      { error: 'Failed to create rule', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 400 }
    )
  }
}
