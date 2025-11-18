import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { communityService } from '@/lib/services/community-service'
import { withErrorHandler } from '@/lib/errors'

const UpdateCommunitySchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().optional(),
  settings: z.record(z.any()).optional(),
  status: z.enum(['ACTIVE', 'SUSPENDED', 'ARCHIVED']).optional(),
})

export const GET = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const community = await communityService.findById(params.id)
  return NextResponse.json(community)
})

export const PUT = withErrorHandler(async (
  request: NextRequest,
  { params }: { params: { id: string } }
) => {
  const body = await request.json()
  const data = UpdateCommunitySchema.parse(body)

  const community = await communityService.update(params.id, data)
  return NextResponse.json(community)
})
