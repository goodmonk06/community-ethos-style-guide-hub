/**
 * Community management service
 */

import { prisma } from '../prisma'
import { logger } from '../logger'
import { metrics, MetricNames } from '../metrics'
import { eventBus } from '../events/event-bus'
import { NotFoundError, ValidationError, ConflictError } from '../errors'
import crypto from 'crypto'

export interface CreateCommunityInput {
  slug: string
  name: string
  description?: string
  settings?: Record<string, any>
  ownerId: string
}

export interface UpdateCommunityInput {
  name?: string
  description?: string
  settings?: Record<string, any>
  status?: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED'
}

export class CommunityService {
  async create(input: CreateCommunityInput) {
    logger.info('Creating community', { slug: input.slug })

    // Validate slug format
    if (!/^[a-z0-9-]+$/.test(input.slug)) {
      throw new ValidationError('Slug must contain only lowercase letters, numbers, and hyphens')
    }

    // Check if slug is already taken
    const existing = await prisma.community.findUnique({
      where: { slug: input.slug },
    })

    if (existing) {
      throw new ConflictError('Community slug already exists')
    }

    // Create community and add owner as member
    const community = await prisma.community.create({
      data: {
        slug: input.slug,
        name: input.name,
        description: input.description,
        settings: input.settings ? JSON.stringify(input.settings) : null,
        members: {
          create: {
            userId: input.ownerId,
            role: 'OWNER',
          },
        },
      },
      include: {
        members: {
          include: {
            user: true,
          },
        },
      },
    })

    await eventBus.emit({
      type: 'community.created',
      communityId: community.id,
      slug: community.slug,
      name: community.name,
      timestamp: new Date(),
    })

    metrics.incrementCounter(MetricNames.COMMUNITY_CREATED)
    logger.info('Community created', { communityId: community.id })

    return community
  }

  async findById(id: string) {
    const community = await prisma.community.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: true,
          },
        },
        guides: {
          where: { isActive: true },
          take: 10,
        },
      },
    })

    if (!community) {
      throw new NotFoundError('Community', id)
    }

    return community
  }

  async findBySlug(slug: string) {
    const community = await prisma.community.findUnique({
      where: { slug },
      include: {
        members: {
          include: {
            user: true,
          },
        },
        guides: {
          where: { isActive: true },
        },
      },
    })

    if (!community) {
      throw new NotFoundError('Community', slug)
    }

    return community
  }

  async list(options: { status?: string; skip?: number; take?: number } = {}) {
    const { status, skip = 0, take = 20 } = options

    const communities = await prisma.community.findMany({
      where: status ? { status: status as any } : undefined,
      skip,
      take,
      include: {
        _count: {
          select: {
            members: true,
            guides: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    })

    return communities
  }

  async update(id: string, input: UpdateCommunityInput) {
    logger.info('Updating community', { communityId: id })

    const community = await prisma.community.update({
      where: { id },
      data: {
        name: input.name,
        description: input.description,
        settings: input.settings ? JSON.stringify(input.settings) : undefined,
        status: input.status,
      },
    })

    return community
  }

  async addMember(communityId: string, userId: string, role: 'ADMIN' | 'MODERATOR' | 'MEMBER' = 'MEMBER') {
    logger.info('Adding member to community', { communityId, userId })

    const member = await prisma.communityMember.create({
      data: {
        communityId,
        userId,
        role,
      },
      include: {
        user: true,
      },
    })

    await eventBus.emit({
      type: 'community.member.joined',
      communityId,
      userId,
      role,
      timestamp: new Date(),
    })

    return member
  }

  async removeMember(communityId: string, userId: string) {
    logger.info('Removing member from community', { communityId, userId })

    await prisma.communityMember.deleteMany({
      where: {
        communityId,
        userId,
      },
    })
  }

  async getMemberRole(communityId: string, userId: string): Promise<string | null> {
    const member = await prisma.communityMember.findFirst({
      where: {
        communityId,
        userId,
      },
    })

    return member?.role || null
  }
}

export const communityService = new CommunityService()
