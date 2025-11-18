# Architecture

## Overview

The Community Ethos Style Guide Hub is built as a modern, full-stack TypeScript application with a clean layered architecture optimized for maintainability, extensibility, and integration with other systems.

## Technology Stack

- **Frontend**: Next.js 14 (App Router), React 18, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL 16 with Prisma ORM
- **Runtime**: Node.js 18+
- **Language**: TypeScript (strict mode)
- **Container**: Docker & Docker Compose

## Architecture Layers

```
┌─────────────────────────────────────────┐
│           Presentation Layer            │
│  (Next.js Pages, React Components)      │
└─────────────────────────────────────────┘
                  │
┌─────────────────────────────────────────┐
│           API Layer                     │
│  (Next.js API Routes, Route Handlers)   │
└─────────────────────────────────────────┘
                  │
┌─────────────────────────────────────────┐
│          Service Layer                  │
│  (Business Logic, Domain Services)      │
└─────────────────────────────────────────┘
                  │
┌─────────────────────────────────────────┐
│         Infrastructure Layer            │
│  (Prisma ORM, Adapters, Events)         │
└─────────────────────────────────────────┘
                  │
┌─────────────────────────────────────────┐
│           Data Layer                    │
│         (PostgreSQL)                    │
└─────────────────────────────────────────┘
```

## Directory Structure

```
community-ethos-style-guide-hub/
├── src/
│   ├── app/                    # Next.js App Router pages and API routes
│   │   ├── api/               # API route handlers
│   │   │   ├── analytics/     # Analytics endpoints
│   │   │   ├── communities/   # Community management
│   │   │   ├── guides/        # Style guide CRUD
│   │   │   ├── rules/         # Rule management
│   │   │   └── style/         # Text checking
│   │   ├── check/             # Text checker UI
│   │   ├── guides/            # Guide management UI
│   │   ├── layout.tsx         # Root layout
│   │   ├── page.tsx           # Homepage
│   │   └── globals.css        # Global styles
│   ├── cli/                   # CLI tools
│   │   └── index.ts           # Admin CLI
│   ├── components/            # Reusable React components
│   └── lib/                   # Core business logic
│       ├── adapters/          # External service adapters
│       │   ├── index.ts       # Adapter registry
│       │   ├── llm-adapter.ts # LLM integration
│       │   └── notification-adapter.ts
│       ├── events/            # Domain events
│       │   ├── event-bus.ts   # Event bus implementation
│       │   └── types.ts       # Event type definitions
│       ├── services/          # Business logic services
│       │   └── community-service.ts
│       ├── errors.ts          # Error handling
│       ├── logger.ts          # Logging utility
│       ├── metrics.ts         # Metrics collection
│       ├── prisma.ts          # Prisma client
│       ├── style-checker.ts   # Core checking logic
│       └── types.ts           # TypeScript types
├── prisma/
│   ├── schema.prisma          # Database schema
│   ├── seed.ts                # Basic seed data
│   └── seed-enhanced.ts       # Comprehensive seed
├── docs/                      # Documentation
├── public/                    # Static assets
├── docker-compose.yml         # Docker orchestration
├── Dockerfile                 # App container
└── package.json              # Dependencies and scripts
```

## Core Components

### 1. API Layer

Built on Next.js 14 App Router with centralized error handling:

```typescript
export const POST = withErrorHandler(async (request: NextRequest) => {
  // Request validation with Zod
  const body = await request.json()
  const data = Schema.parse(body)

  // Business logic
  const result = await service.operation(data)

  // Logging and metrics
  logger.info('Operation completed')
  metrics.incrementCounter('operation.success')

  return NextResponse.json(result)
})
```

**Key Features:**
- Zod schema validation on all inputs
- Consistent error responses via `withErrorHandler`
- Structured logging with context
- Metrics collection for observability
- Type-safe end-to-end

### 2. Service Layer

Encapsulates business logic and domain operations:

```typescript
export class CommunityService {
  async create(input: CreateCommunityInput) {
    // Validation
    // Database operations
    // Event emission
    // Metrics tracking
    return community
  }
}
```

**Responsibilities:**
- Business rule enforcement
- Transaction management
- Domain event emission
- Service coordination

### 3. Style Checking Engine

Pattern-based text analysis supporting multiple rule types:

```typescript
export class StyleChecker {
  static checkText(text: string, rules: StyleRule[]): StyleSuggestion[] {
    // For each rule, apply pattern matching
    // Return violations with precise text positions
  }
}
```

**Rule Types:**
- `preferred_phrase`: Suggests alternatives
- `avoid_phrase`: Flags prohibited terms
- `tone_principle`: Enforces tone guidelines
- `formatting`: Regex-based validation

### 4. Event System

Lightweight event bus for domain events:

```typescript
eventBus.on('guide.created', async (event) => {
  // Send notifications
  // Update analytics
  // Trigger workflows
})

await eventBus.emit({
  type: 'guide.created',
  guideId: guide.id,
  // ...
})
```

**Benefits:**
- Decoupled components
- Extensible workflows
- Audit trail capability
- Integration hooks

### 5. Adapter Pattern

Abstractions for external services:

```typescript
interface INotificationAdapter {
  send(payload: NotificationPayload): Promise<void>
}

interface ILLMAdapter {
  rewrite(request: RewriteRequest): Promise<RewriteResponse>
}
```

**Implementations:**
- Console (development)
- Webhook (production)
- OpenAI (LLM provider)
- Mock (testing)

## Data Model

### Core Entities

1. **User**: System users with roles
2. **Community**: Organizational units
3. **StyleGuide**: Style guide definitions
4. **StyleRule**: Individual rules
5. **CheckHistory**: Checking audit trail
6. **RuleViolation**: Individual violations

### Relationships

```
Community 1──N CommunityMember N──1 User
    │
    └── 1──N StyleGuide N──1 User (creator)
              │
              ├── 1──N StyleRule N──1 RuleCategory
              ├── 1──N StyleGuideVersion
              └── 1──N CheckHistory N──1 User
                         │
                         └── 1──N RuleViolation N──1 StyleRule
```

## Infrastructure

### Error Handling

Centralized error management with custom error types:

```typescript
class AppError extends Error {
  constructor(message, statusCode, code, details)
}

// Specialized errors
ValidationError (400)
NotFoundError (404)
UnauthorizedError (401)
ForbiddenError (403)
ConflictError (409)
```

### Logging

Structured logging with context:

```typescript
logger.info('Operation started', { userId, guideId })
logger.error('Operation failed', error, { context })
```

### Metrics

Performance and usage tracking:

```typescript
metrics.incrementCounter('api.request', { endpoint, method })
metrics.recordTiming('db.query', duration)
metrics.recordGauge('active.users', count)
```

## Scalability Considerations

### Database

- Indexed columns for common queries
- Cascade deletes for data integrity
- JSON columns for flexible metadata
- Connection pooling via Prisma

### Caching Strategy (Future)

- Redis for session data
- CDN for static assets
- API response caching
- Computed analytics caching

### Horizontal Scaling

- Stateless API design
- Database connection pooling
- Event bus can be replaced with message queue
- Health checks for load balancers

## Security

### Input Validation

- Zod schemas on all API inputs
- Type-safe throughout application
- SQL injection prevention via Prisma
- XSS protection via React

### Authentication & Authorization

- API key system implemented
- Role-based access control (RBAC)
- Community-level permissions
- User role hierarchy

### Data Protection

- Password hashing (when auth added)
- Secure API key generation
- HTTPS in production
- Rate limiting (future)

## Extension Points

### Adding New Rule Types

1. Add enum value to `RuleType` in schema
2. Define pattern interface in `types.ts`
3. Implement checker in `StyleChecker`
4. Update UI components

### Adding New Adapters

1. Define interface in `lib/adapters/`
2. Implement adapter class
3. Register in adapter registry
4. Configure via environment variables

### Adding New Events

1. Define event type in `events/types.ts`
2. Emit event in service layer
3. Register handlers in `event-bus.ts`
4. Implement handler logic

## Deployment

### Development

```bash
npm run dev
# or with Docker
docker-compose up -d postgres
npm run dev
```

### Production

```bash
# Build and run with Docker
docker-compose up -d
```

### Environment Variables

```env
DATABASE_URL=postgresql://...
NODE_ENV=production
OPENAI_API_KEY=sk-...
NOTIFICATION_WEBHOOK_URL=https://...
```

## Testing Strategy

### Unit Tests

- Service layer business logic
- Style checker algorithms
- Utility functions
- Error handling

### Integration Tests

- API endpoints end-to-end
- Database operations
- Event emission and handling

### Test Fixtures

- Factory functions for test data
- Shared test utilities
- Mock adapters

## Monitoring & Observability

### Logging

- Structured JSON logs
- Contextual information
- Error stack traces
- Performance metrics

### Metrics

- API request counts
- Response times
- Error rates
- Business metrics (checks, violations)

### Health Checks

- Database connectivity
- API responsiveness
- Disk space
- Memory usage

## Future Enhancements

1. **Real-time Collaboration**: WebSocket support for live editing
2. **Machine Learning**: Pattern learning from corrections
3. **Multi-language**: i18n support
4. **Advanced Analytics**: Dashboards and reporting
5. **Plugin System**: User-defined rule types
6. **API Rate Limiting**: Prevent abuse
7. **Caching Layer**: Redis integration
8. **Search**: Full-text search with Elasticsearch
9. **Webhooks**: Outbound event notifications
10. **GraphQL**: Alternative API interface
