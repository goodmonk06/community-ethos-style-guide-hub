/**
 * Domain event types for the style guide system
 */

export interface BaseEvent {
  type: string
  timestamp: Date
  metadata?: Record<string, any>
}

export interface GuideCreatedEvent extends BaseEvent {
  type: 'guide.created'
  guideId: string
  communityId: string
  createdById?: string
  title: string
}

export interface GuideUpdatedEvent extends BaseEvent {
  type: 'guide.updated'
  guideId: string
  communityId: string
  updatedById?: string
  changes: string[]
}

export interface GuidePublishedEvent extends BaseEvent {
  type: 'guide.published'
  guideId: string
  communityId: string
  version: number
}

export interface RuleCreatedEvent extends BaseEvent {
  type: 'rule.created'
  ruleId: string
  guideId: string
  ruleType: string
}

export interface RuleUpdatedEvent extends BaseEvent {
  type: 'rule.updated'
  ruleId: string
  guideId: string
  changes: string[]
}

export interface TextCheckedEvent extends BaseEvent {
  type: 'text.checked'
  checkHistoryId: string
  guideId?: string
  userId?: string
  violationCount: number
  source?: string
}

export interface RuleViolatedEvent extends BaseEvent {
  type: 'rule.violated'
  ruleId: string
  violationId: string
  checkHistoryId: string
  severity: 'ERROR' | 'WARNING' | 'INFO'
}

export interface CommunityCreatedEvent extends BaseEvent {
  type: 'community.created'
  communityId: string
  slug: string
  name: string
}

export interface UserJoinedCommunityEvent extends BaseEvent {
  type: 'community.member.joined'
  communityId: string
  userId: string
  role: string
}

export type DomainEvent =
  | GuideCreatedEvent
  | GuideUpdatedEvent
  | GuidePublishedEvent
  | RuleCreatedEvent
  | RuleUpdatedEvent
  | TextCheckedEvent
  | RuleViolatedEvent
  | CommunityCreatedEvent
  | UserJoinedCommunityEvent

export type EventHandler<T extends DomainEvent = DomainEvent> = (event: T) => Promise<void> | void
