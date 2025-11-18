import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const UpdateGuideSchema = z.object({
  title: z.string().optional(),
  descriptionMarkdown: z.string().optional(),
})

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const guide = await prisma.styleGuide.findUnique({
      where: { id: params.id },
      include: {
        rules: {
          orderBy: { createdAt: 'desc' },
        },
      },
    })

    if (!guide) {
      return NextResponse.json(
        { error: 'Guide not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(guide)
  } catch (error) {
    console.error('Failed to fetch guide:', error)
    return NextResponse.json(
      { error: 'Failed to fetch guide' },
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
    const data = UpdateGuideSchema.parse(body)

    const guide = await prisma.styleGuide.update({
      where: { id: params.id },
      data,
    })

    return NextResponse.json(guide)
  } catch (error) {
    console.error('Failed to update guide:', error)
    return NextResponse.json(
      { error: 'Failed to update guide' },
      { status: 400 }
    )
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await prisma.styleGuide.delete({
      where: { id: params.id },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Failed to delete guide:', error)
    return NextResponse.json(
      { error: 'Failed to delete guide' },
      { status: 400 }
    )
  }
}
