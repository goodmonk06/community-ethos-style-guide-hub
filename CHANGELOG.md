# Changelog

All notable changes to the Community Ethos Style Guide Hub will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2024-01-15 - Phase 3 Release

### Added

#### Domain Model Expansion
- **User Management**: Full user system with roles (Admin, Moderator, Member)
- **Community System**: Multi-tenant communities with member management
- **Style Guide Versioning**: Track changes with `StyleGuideVersion`
- **Check History**: Complete audit trail of all style checks with `CheckHistory` and `RuleViolation`
- **Rule Categories**: Organize rules into logical categories
- **Rule Templates**: Reusable rule presets for quick guide creation
- **API Keys**: Secure API access with permission-based keys
- **Rule Severity**: ERROR, WARNING, INFO levels for rules

#### Infrastructure
- **Centralized Error Handling**: Consistent API error responses with custom error types
- **Structured Logging**: Contextual logging with log levels (debug, info, warn, error)
- **Metrics Collection**: Track API usage, checking patterns, and performance
- **Event System**: Domain events with event bus for extensibility
- **Adapter Pattern**: Pluggable providers for notifications and LLM integration

#### API Routes
- `POST /api/communities` - Create communities
- `GET /api/communities` - List communities
- `GET /api/communities/:id` - Get community details
- `PUT /api/communities/:id` - Update community
- `GET /api/analytics/violations` - Violation analytics
- `GET /api/analytics/checks` - Check statistics

#### Developer Experience
- **CLI Tool**: Admin commands (`db:stats`, `community:list`, `guide:stats`, `analytics:top-violations`)
- **Enhanced Seed Data**: Comprehensive demo data with users, communities, and realistic content
- **Docker Support**: Full application Dockerfile with multi-stage build
- **Prettier Integration**: Code formatting with `npm run format`
- **TypeScript Strict Mode**: Enhanced type safety
- **Test Coverage**: Expanded test suite with factories and fixtures

#### Documentation
- **Phase 3 Overview**: Strategic planning document
- **Architecture Guide**: Comprehensive architecture documentation
- **Integration Recipes**: Practical integration examples for GitHub, Slack, Discord, VS Code, and more
- **API Documentation**: Enhanced API reference in README

### Changed

- **Enhanced `/api/style/check`**: Now saves history, emits events, tracks metrics
- **Schema Updates**: Major Prisma schema expansion with new entities
- **StyleGuide**: Added `status`, `version`, `isActive`, `publishedAt`, `createdById`
- **StyleRule**: Added `categoryId`, `severity`, `isEnabled`, `sortOrder`, `metadata`
- **docker-compose.yml**: Now includes full app stack, not just database

### Improved

- Type safety throughout application
- API error responses with proper HTTP status codes
- Logging across all operations
- Performance metrics collection
- Event-driven architecture for extensibility

## [0.1.0] - 2024-01-01 - Initial Release

### Added

- Basic style guide CRUD operations
- Four rule types: `preferred_phrase`, `avoid_phrase`, `tone_principle`, `formatting`
- Text checking API with pattern matching
- Next.js 14 UI with App Router
- PostgreSQL database with Prisma ORM
- Docker Compose setup for database
- Basic test suite with Jest
- Sample seed data
- RESTful API endpoints
- README with quick start guide

### Initial Features

- Style guide management
- Rule creation and editing
- Real-time text checking
- Pattern-based violation detection
- Example good/bad text
- Community ID association (string-based)

---

## Future Roadmap

### Version 0.3.0 - Advanced Analytics
- Real-time dashboards
- Trend analysis
- Violation heatmaps
- Export reports (PDF, CSV)

### Version 0.4.0 - Collaboration
- Real-time collaborative editing
- Comments and discussions
- Approval workflows
- Change review system

### Version 0.5.0 - AI Enhancement
- LLM-powered rewriting
- Pattern learning from corrections
- Smart rule suggestions
- Auto-categorization

### Version 1.0.0 - Production Ready
- Full authentication system
- Advanced rate limiting
- Caching layer (Redis)
- Search (Elasticsearch)
- Webhooks
- GraphQL API
- Multi-language support
- Plugin marketplace
