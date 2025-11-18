import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const UpdateRuleSchema = z.object({
  ruleType: z.enum(['preferred_phrase', 'avoid_phrase', 'tone_principle', 'formatting']).optional(),
  patternJson: z.string().optional(),
  exampleGoodMarkdown: z.string().optional(),
  exampleBadMarkdown: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const rule = await prisma.styleRule.findUnique({
      where: { id: params.id },
      include: {
        guide: true,
      },
    })

    if (!rule) {
      return NextResponse.json(
        { error: 'Rule not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(rule)
  } catch (error) {
    console.error('Failed to fetch rule:', error)
    return NextResponse.json(
      { error: 'Failed to fetch rule' },
      { status: 500 }
    )
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json()
    const data = UpdateRuleSchema.parse(body)

    // Validate patternJson if provided
    if (data.patternJson) {
      try {
        JSON.parse(data.patternJson)
      } catch {
        return NextResponse.json(
          { error: 'patternJson must be valid JSON' },
          { status: 400 }
        )
      }
    }

    const rule = await prisma.styleRule.update({
      where: { id: params.id },
      data,
    })

    return NextResponse.json(rule)
  } catch (error) {
    console.error('Failed to update rule:', error)
    return NextResponse.json(
      { error: 'Failed to update rule' },
      { status: 400 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.styleRule.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete rule:', error)
    return NextResponse.json(
      { error: 'Failed to delete rule' },
      { status: 400 }
    )
  }
}
