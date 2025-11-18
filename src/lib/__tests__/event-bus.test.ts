import { eventBus } from '../events/event-bus'
import { GuideCreatedEvent } from '../events/types'

describe('EventBus', () => {
  beforeEach(() => {
    eventBus.clear()
  })

  describe('on and emit', () => {
    it('should register and call event handler', async () => {
      const handler = jest.fn()
      eventBus.on('guide.created', handler)

      const event: GuideCreatedEvent = {
        type: 'guide.created',
        guideId: 'guide-123',
        communityId: 'comm-123',
        title: 'Test Guide',
        timestamp: new Date(),
      }

      await eventBus.emit(event)

      expect(handler).toHaveBeenCalledWith(event)
      expect(handler).toHaveBeenCalledTimes(1)
    })

    it('should call multiple handlers for same event', async () => {
      const handler1 = jest.fn()
      const handler2 = jest.fn()

      eventBus.on('guide.created', handler1)
      eventBus.on('guide.created', handler2)

      const event: GuideCreatedEvent = {
        type: 'guide.created',
        guideId: 'guide-123',
        communityId: 'comm-123',
        title: 'Test Guide',
        timestamp: new Date(),
      }

      await eventBus.emit(event)

      expect(handler1).toHaveBeenCalledWith(event)
      expect(handler2).toHaveBeenCalledWith(event)
    })

    it('should handle async handlers', async () => {
      const results: string[] = []

      eventBus.on('guide.created', async (event) => {
        await new Promise((resolve) => setTimeout(resolve, 10))
        results.push('handler1')
      })

      eventBus.on('guide.created', async (event) => {
        await new Promise((resolve) => setTimeout(resolve, 5))
        results.push('handler2')
      })

      const event: GuideCreatedEvent = {
        type: 'guide.created',
        guideId: 'guide-123',
        communityId: 'comm-123',
        title: 'Test Guide',
        timestamp: new Date(),
      }

      await eventBus.emit(event)

      expect(results).toContain('handler1')
      expect(results).toContain('handler2')
    })

    it('should continue with other handlers even if one fails', async () => {
      const successHandler = jest.fn()

      eventBus.on('guide.created', async () => {
        throw new Error('Handler error')
      })

      eventBus.on('guide.created', successHandler)

      const event: GuideCreatedEvent = {
        type: 'guide.created',
        guideId: 'guide-123',
        communityId: 'comm-123',
        title: 'Test Guide',
        timestamp: new Date(),
      }

      await eventBus.emit(event)

      expect(successHandler).toHaveBeenCalled()
    })
  })

  describe('off', () => {
    it('should unregister event handler', async () => {
      const handler = jest.fn()

      eventBus.on('guide.created', handler)
      eventBus.off('guide.created', handler)

      const event: GuideCreatedEvent = {
        type: 'guide.created',
        guideId: 'guide-123',
        communityId: 'comm-123',
        title: 'Test Guide',
        timestamp: new Date(),
      }

      await eventBus.emit(event)

      expect(handler).not.toHaveBeenCalled()
    })
  })

  describe('getEventTypes', () => {
    it('should return registered event types', () => {
      eventBus.on('guide.created', jest.fn())
      eventBus.on('text.checked', jest.fn())

      const types = eventBus.getEventTypes()

      expect(types).toContain('guide.created')
      expect(types).toContain('text.checked')
    })
  })
})
