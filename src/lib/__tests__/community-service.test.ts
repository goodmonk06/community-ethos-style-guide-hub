import { CommunityService } from '../services/community-service'
import { prisma } from '../prisma'
import { ConflictError, ValidationError, NotFoundError } from '../errors'

// Mock Prisma
jest.mock('../prisma', () => ({
  prisma: {
    community: {
      findUnique: jest.fn(),
      findMany: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      count: jest.fn(),
    },
    communityMember: {
      create: jest.fn(),
      deleteMany: jest.fn(),
      findFirst: jest.fn(),
    },
  },
}))

// Mock event bus
jest.mock('../events/event-bus', () => ({
  eventBus: {
    emit: jest.fn(),
  },
}))

describe('CommunityService', () => {
  let service: CommunityService

  beforeEach(() => {
    service = new CommunityService()
    jest.clearAllMocks()
  })

  describe('create', () => {
    it('should create a community with valid data', async () => {
      const mockCommunity = {
        id: 'comm-123',
        slug: 'test-community',
        name: 'Test Community',
        description: 'A test community',
        status: 'ACTIVE',
        createdAt: new Date(),
        updatedAt: new Date(),
        members: [
          {
            id: 'mem-1',
            userId: 'user-1',
            role: 'OWNER',
            joinedAt: new Date(),
            user: {
              id: 'user-1',
              email: 'owner@test.com',
              name: 'Owner',
            },
          },
        ],
      }

      ;(prisma.community.findUnique as jest.Mock).mockResolvedValue(null)
      ;(prisma.community.create as jest.Mock).mockResolvedValue(mockCommunity)

      const result = await service.create({
        slug: 'test-community',
        name: 'Test Community',
        description: 'A test community',
        ownerId: 'user-1',
      })

      expect(result).toEqual(mockCommunity)
      expect(prisma.community.findUnique).toHaveBeenCalledWith({
        where: { slug: 'test-community' },
      })
    })

    it('should reject invalid slug format', async () => {
      await expect(
        service.create({
          slug: 'Invalid Slug!',
          name: 'Test',
          ownerId: 'user-1',
        })
      ).rejects.toThrow(ValidationError)
    })

    it('should reject duplicate slug', async () => {
      ;(prisma.community.findUnique as jest.Mock).mockResolvedValue({
        id: 'existing',
        slug: 'test-community',
      })

      await expect(
        service.create({
          slug: 'test-community',
          name: 'Test',
          ownerId: 'user-1',
        })
      ).rejects.toThrow(ConflictError)
    })
  })

  describe('findById', () => {
    it('should return community if found', async () => {
      const mockCommunity = {
        id: 'comm-123',
        slug: 'test',
        name: 'Test',
        members: [],
        guides: [],
      }

      ;(prisma.community.findUnique as jest.Mock).mockResolvedValue(mockCommunity)

      const result = await service.findById('comm-123')
      expect(result).toEqual(mockCommunity)
    })

    it('should throw NotFoundError if community does not exist', async () => {
      ;(prisma.community.findUnique as jest.Mock).mockResolvedValue(null)

      await expect(service.findById('nonexistent')).rejects.toThrow(NotFoundError)
    })
  })

  describe('list', () => {
    it('should return list of communities', async () => {
      const mockCommunities = [
        {
          id: 'comm-1',
          slug: 'test-1',
          name: 'Test 1',
          _count: { members: 5, guides: 3 },
        },
        {
          id: 'comm-2',
          slug: 'test-2',
          name: 'Test 2',
          _count: { members: 10, guides: 7 },
        },
      ]

      ;(prisma.community.findMany as jest.Mock).mockResolvedValue(mockCommunities)

      const result = await service.list()
      expect(result).toEqual(mockCommunities)
      expect(result).toHaveLength(2)
    })

    it('should filter by status', async () => {
      ;(prisma.community.findMany as jest.Mock).mockResolvedValue([])

      await service.list({ status: 'ACTIVE' })

      expect(prisma.community.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { status: 'ACTIVE' },
        })
      )
    })
  })

  describe('addMember', () => {
    it('should add member to community', async () => {
      const mockMember = {
        id: 'mem-1',
        communityId: 'comm-1',
        userId: 'user-1',
        role: 'MEMBER',
        joinedAt: new Date(),
        user: {
          id: 'user-1',
          email: 'user@test.com',
          name: 'User',
        },
      }

      ;(prisma.communityMember.create as jest.Mock).mockResolvedValue(mockMember)

      const result = await service.addMember('comm-1', 'user-1', 'MEMBER')
      expect(result).toEqual(mockMember)
    })
  })

  describe('getMemberRole', () => {
    it('should return member role if found', async () => {
      ;(prisma.communityMember.findFirst as jest.Mock).mockResolvedValue({
        role: 'ADMIN',
      })

      const result = await service.getMemberRole('comm-1', 'user-1')
      expect(result).toBe('ADMIN')
    })

    it('should return null if member not found', async () => {
      ;(prisma.communityMember.findFirst as jest.Mock).mockResolvedValue(null)

      const result = await service.getMemberRole('comm-1', 'user-1')
      expect(result).toBeNull()
    })
  })
})
