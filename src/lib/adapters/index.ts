/**
 * Centralized adapter registry
 */

export * from './notification-adapter'
export * from './llm-adapter'

import { INotificationAdapter, notificationAdapter } from './notification-adapter'
import { ILLMAdapter, llmAdapter } from './llm-adapter'

export interface Adapters {
  notification: INotificationAdapter
  llm: ILLMAdapter
}

/**
 * Global adapter registry
 */
class AdapterRegistry {
  private adapters: Adapters

  constructor() {
    this.adapters = {
      notification: notificationAdapter,
      llm: llmAdapter,
    }
  }

  /**
   * Get notification adapter
   */
  get notification(): INotificationAdapter {
    return this.adapters.notification
  }

  /**
   * Get LLM adapter
   */
  get llm(): ILLMAdapter {
    return this.adapters.llm
  }

  /**
   * Replace notification adapter (useful for testing)
   */
  setNotificationAdapter(adapter: INotificationAdapter) {
    this.adapters.notification = adapter
  }

  /**
   * Replace LLM adapter (useful for testing)
   */
  setLLMAdapter(adapter: ILLMAdapter) {
    this.adapters.llm = adapter
  }

  /**
   * Get all adapters
   */
  getAll(): Adapters {
    return this.adapters
  }
}

export const adapters = new AdapterRegistry()
