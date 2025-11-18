/**
 * Notification adapter interface
 * Provides abstraction for sending notifications to various channels
 */

export interface NotificationPayload {
  title: string
  message: string
  data?: Record<string, any>
  channels?: NotificationChannel[]
  recipients?: string[]
  priority?: 'low' | 'normal' | 'high'
}

export type NotificationChannel = 'email' | 'slack' | 'discord' | 'webhook' | 'in-app'

export interface INotificationAdapter {
  send(payload: NotificationPayload): Promise<void>
  sendToUser(userId: string, payload: NotificationPayload): Promise<void>
  sendToCommunity(communityId: string, payload: NotificationPayload): Promise<void>
}

/**
 * Console notification adapter (for development/testing)
 */
export class ConsoleNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload): Promise<void> {
    console.log('[NOTIFICATION]', JSON.stringify(payload, null, 2))
  }

  async sendToUser(userId: string, payload: NotificationPayload): Promise<void> {
    console.log(`[NOTIFICATION TO USER ${userId}]`, JSON.stringify(payload, null, 2))
  }

  async sendToCommunity(communityId: string, payload: NotificationPayload): Promise<void> {
    console.log(`[NOTIFICATION TO COMMUNITY ${communityId}]`, JSON.stringify(payload, null, 2))
  }
}

/**
 * Webhook notification adapter
 */
export class WebhookNotificationAdapter implements INotificationAdapter {
  constructor(private webhookUrl: string) {}

  async send(payload: NotificationPayload): Promise<void> {
    try {
      await fetch(this.webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
    } catch (error) {
      console.error('Webhook notification failed:', error)
    }
  }

  async sendToUser(userId: string, payload: NotificationPayload): Promise<void> {
    await this.send({ ...payload, recipients: [userId] })
  }

  async sendToCommunity(communityId: string, payload: NotificationPayload): Promise<void> {
    await this.send({ ...payload, data: { ...payload.data, communityId } })
  }
}

// Default notification adapter
export const notificationAdapter: INotificationAdapter =
  process.env.NOTIFICATION_WEBHOOK_URL
    ? new WebhookNotificationAdapter(process.env.NOTIFICATION_WEBHOOK_URL)
    : new ConsoleNotificationAdapter()
