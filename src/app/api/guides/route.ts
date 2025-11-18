import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const CreateGuideSchema = z.object({
  communityId: z.string(),
  title: z.string(),
  descriptionMarkdown: z.string(),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const communityId = searchParams.get('communityId')

    const guides = await prisma.styleGuide.findMany({
      where: communityId ? { communityId } : undefined,
      include: {
        rules: {
          select: {
            id: true,
            ruleType: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return NextResponse.json(guides)
  } catch (error) {
    console.error('Failed to fetch guides:', error)
    return NextResponse.json(
      { error: 'Failed to fetch guides' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const data = CreateGuideSchema.parse(body)

    const guide = await prisma.styleGuide.create({
      data,
    })

    return NextResponse.json(guide, { status: 201 })
  } catch (error) {
    console.error('Failed to create guide:', error)
    return NextResponse.json(
      { error: 'Failed to create guide', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 400 }
    )
  }
}
