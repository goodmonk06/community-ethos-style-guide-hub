/**
 * Simple in-memory event bus for domain events
 * In production, this could be replaced with a message queue (RabbitMQ, Redis, etc.)
 */

import { DomainEvent, EventHandler } from './types'
import { logger } from '../logger'
import { metrics, MetricNames } from '../metrics'

class EventBus {
  private handlers: Map<string, EventHandler[]> = new Map()

  /**
   * Subscribe to an event type
   */
  on<T extends DomainEvent>(eventType: T['type'], handler: EventHandler<T>) {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, [])
    }
    this.handlers.get(eventType)!.push(handler as EventHandler)
    logger.debug(`Event handler registered for ${eventType}`)
  }

  /**
   * Unsubscribe from an event type
   */
  off(eventType: string, handler: EventHandler) {
    const handlers = this.handlers.get(eventType)
    if (handlers) {
      const index = handlers.indexOf(handler)
      if (index !== -1) {
        handlers.splice(index, 1)
      }
    }
  }

  /**
   * Emit an event
   */
  async emit<T extends DomainEvent>(event: T): Promise<void> {
    const handlers = this.handlers.get(event.type) || []

    logger.info(`Event emitted: ${event.type}`, { event })
    metrics.incrementCounter('event.emitted', { type: event.type })

    // Execute handlers in parallel
    const results = await Promise.allSettled(
      handlers.map((handler) => this.executeHandler(handler, event))
    )

    // Log any handler failures
    results.forEach((result, index) => {
      if (result.status === 'rejected') {
        logger.error(
          `Event handler failed for ${event.type}`,
          result.reason,
          { handlerIndex: index }
        )
        metrics.incrementCounter('event.handler.error', { type: event.type })
      }
    })
  }

  /**
   * Execute a single handler with error handling
   */
  private async executeHandler(handler: EventHandler, event: DomainEvent): Promise<void> {
    try {
      await handler(event)
    } catch (error) {
      // Re-throw to be caught by Promise.allSettled
      throw error
    }
  }

  /**
   * Get all registered event types
   */
  getEventTypes(): string[] {
    return Array.from(this.handlers.keys())
  }

  /**
   * Clear all handlers (useful for testing)
   */
  clear() {
    this.handlers.clear()
  }
}

// Export singleton instance
export const eventBus = new EventBus()
