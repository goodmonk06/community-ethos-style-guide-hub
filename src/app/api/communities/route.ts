import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { communityService } from '@/lib/services/community-service'
import { withErrorHandler } from '@/lib/errors'
import { logger } from '@/lib/logger'

const CreateCommunitySchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'),
  name: z.string().min(1).max(100),
  description: z.string().optional(),
  settings: z.record(z.any()).optional(),
  ownerId: z.string(),
})

export const GET = withErrorHandler(async (request: NextRequest) => {
  const { searchParams } = new URL(request.url)
  const status = searchParams.get('status') || undefined
  const skip = parseInt(searchParams.get('skip') || '0')
  const take = parseInt(searchParams.get('take') || '20')

  logger.info('Listing communities', { status, skip, take })

  const communities = await communityService.list({ status, skip, take })

  return NextResponse.json(communities)
})

export const POST = withErrorHandler(async (request: NextRequest) => {
  const body = await request.json()
  const data = CreateCommunitySchema.parse(body)

  logger.info('Creating community', { slug: data.slug })

  const community = await communityService.create(data)

  return NextResponse.json(community, { status: 201 })
})
