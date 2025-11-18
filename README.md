# Community Ethos Style Guide Hub

A centralized hub for managing community tone, language, and style guidelines with built-in linting and suggestion API for text.

## Features

- 📝 **Style Guide Management**: Create and manage multiple style guides for different communities
- 🔍 **Text Checking**: Real-time style checking with detailed suggestions
- 🎯 **Rule Types**: Support for multiple rule types:
  - `preferred_phrase`: Suggest better alternatives
  - `avoid_phrase`: Flag problematic language
  - `tone_principle`: Enforce tone guidelines
  - `formatting`: Check formatting patterns
- 🚀 **RESTful API**: Easy integration with content tools
- 🎨 **Modern UI**: Clean, responsive interface for managing guides and checking text
- 🐳 **Docker Support**: Easy local development with PostgreSQL

## Tech Stack

- **Framework**: Next.js 14 (App Router) with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS
- **Runtime**: Node.js

## Quick Start

### Prerequisites

- Node.js 18+
- Docker and Docker Compose (for database)

### Installation

1. Clone the repository:
```bash
git clone https://github.com/yourusername/community-ethos-style-guide-hub.git
cd community-ethos-style-guide-hub
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Start the PostgreSQL database:
```bash
npm run docker:up
```

5. Run database migrations:
```bash
npm run db:push
```

6. Seed the database with sample data:
```bash
npm run db:seed
```

7. Start the development server:
```bash
npm run dev
```

8. Open [http://localhost:3000](http://localhost:3000) in your browser

## Database Schema

### StyleGuide

| Field                | Type     | Description                    |
|---------------------|----------|--------------------------------|
| id                  | String   | Unique identifier              |
| communityId         | String   | Associated community ID        |
| title               | String   | Guide title                    |
| descriptionMarkdown | Text     | Markdown description           |
| createdAt           | DateTime | Creation timestamp             |

### StyleRule

| Field              | Type     | Description                           |
|-------------------|----------|---------------------------------------|
| id                | String   | Unique identifier                     |
| guideId           | String   | Associated style guide ID             |
| ruleType          | Enum     | Rule type (see below)                 |
| patternJson       | Text     | JSON configuration for the rule       |
| exampleGoodMarkdown | Text   | Good example (optional)               |
| exampleBadMarkdown  | Text   | Bad example (optional)                |
| createdAt         | DateTime | Creation timestamp                    |

## Rule Types and Patterns

### 1. Preferred Phrase

Suggests better alternatives for certain phrases.

```json
{
  "avoid": ["whitelist", "blacklist"],
  "prefer": ["allowlist", "denylist"],
  "caseSensitive": false
}
```

### 2. Avoid Phrase

Flags phrases that should be avoided.

```json
{
  "phrases": ["guys", "hey guys"],
  "reason": "Use gender-neutral alternatives",
  "caseSensitive": false
}
```

### 3. Tone Principle

Enforces tone guidelines based on keywords.

```json
{
  "principle": "Use active voice",
  "keywords": ["be sure to", "make sure"],
  "description": "Prefer direct, active instructions"
}
```

### 4. Formatting

Checks text against regex patterns.

```json
{
  "pattern": "\\b[A-Z]{2,}\\b",
  "description": "Avoid excessive use of ALL CAPS",
  "flags": "g"
}
```

## API Reference

### Check Text

Check text against style rules.

**Endpoint:** `POST /api/style/check`

**Request:**
```json
{
  "text": "Hey guys, just click the button!",
  "guideId": "optional-guide-id"
}
```

**Response:**
```json
{
  "suggestions": [
    {
      "ruleId": "clr...",
      "ruleType": "avoid_phrase",
      "message": "Use gender-neutral alternatives",
      "startIndex": 4,
      "endIndex": 8,
      "originalText": "guys",
      "suggestedText": "everyone",
      "exampleGood": "Hey everyone, welcome!",
      "exampleBad": "Hey guys, welcome!"
    }
  ],
  "checkedAt": "2024-01-01T12:00:00.000Z",
  "guidesUsed": ["Welcoming Community Guidelines (clr...)"]
}
```

### Style Guides

#### List Guides
```http
GET /api/guides?communityId=optional
```

#### Get Guide
```http
GET /api/guides/:id
```

#### Create Guide
```http
POST /api/guides
Content-Type: application/json

{
  "communityId": "my-community",
  "title": "My Style Guide",
  "descriptionMarkdown": "# Guide Description"
}
```

#### Update Guide
```http
PUT /api/guides/:id
Content-Type: application/json

{
  "title": "Updated Title",
  "descriptionMarkdown": "Updated description"
}
```

#### Delete Guide
```http
DELETE /api/guides/:id
```

### Style Rules

#### Create Rule
```http
POST /api/guides/:guideId/rules
Content-Type: application/json

{
  "ruleType": "avoid_phrase",
  "patternJson": "{\"phrases\": [\"example\"], \"reason\": \"Why to avoid\"}",
  "exampleGoodMarkdown": "Good example",
  "exampleBadMarkdown": "Bad example"
}
```

#### Update Rule
```http
PUT /api/rules/:id
Content-Type: application/json

{
  "patternJson": "{\"phrases\": [\"updated\"]}"
}
```

#### Delete Rule
```http
DELETE /api/rules/:id
```

## Integration Examples

### Node.js / TypeScript

```typescript
async function checkText(text: string) {
  const response = await fetch('http://localhost:3000/api/style/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text }),
  })

  const result = await response.json()
  return result.suggestions
}

const suggestions = await checkText('Hey guys, just do it!')
console.log(suggestions)
```

### Python

```python
import requests

def check_text(text):
    response = requests.post(
        'http://localhost:3000/api/style/check',
        json={'text': text}
    )
    return response.json()

result = check_text('Hey guys, just do it!')
print(result['suggestions'])
```

### cURL

```bash
curl -X POST http://localhost:3000/api/style/check \
  -H "Content-Type: application/json" \
  -d '{"text": "Hey guys, just do it!"}'
```

### GitHub Actions

Integrate style checking into your CI/CD pipeline:

```yaml
name: Style Check
on: [pull_request]

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2

      - name: Check PR description
        run: |
          PR_BODY=$(gh pr view ${{ github.event.pull_request.number }} --json body -q .body)

          RESULT=$(curl -X POST http://your-style-hub.com/api/style/check \
            -H "Content-Type: application/json" \
            -d "{\"text\": \"$PR_BODY\"}")

          SUGGESTION_COUNT=$(echo $RESULT | jq '.suggestions | length')

          if [ $SUGGESTION_COUNT -gt 0 ]; then
            echo "Found $SUGGESTION_COUNT style suggestions"
            echo $RESULT | jq '.suggestions'
          fi
```

## Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linting
npm run lint

# Database commands
npm run db:migrate    # Run migrations
npm run db:push       # Push schema changes
npm run db:seed       # Seed database
npm run db:studio     # Open Prisma Studio

# Docker commands
npm run docker:up     # Start PostgreSQL
npm run docker:down   # Stop PostgreSQL

# Testing
npm run test          # Run tests
npm run test:watch    # Run tests in watch mode
```

### Database Management

The application uses Prisma for database management. After modifying the schema in `prisma/schema.prisma`:

```bash
# Generate Prisma Client
npx prisma generate

# Create a migration
npx prisma migrate dev --name your_migration_name

# Reset database (⚠️ deletes all data)
npx prisma migrate reset
```

### Adding New Rule Types

1. Update the `RuleType` enum in `prisma/schema.prisma`
2. Add the pattern interface in `src/lib/types.ts`
3. Implement the checking logic in `src/lib/style-checker.ts`
4. Update the UI in `src/app/guides/[id]/page.tsx`

## Production Deployment

### Environment Variables

Set these environment variables in production:

```bash
DATABASE_URL="postgresql://user:password@host:5432/dbname"
NODE_ENV="production"
```

### Deployment Options

#### Vercel (Recommended for Next.js)

1. Connect your repository to Vercel
2. Set environment variables
3. Deploy!

#### Docker

```bash
# Build production image
docker build -t style-guide-hub .

# Run container
docker run -p 3000:3000 \
  -e DATABASE_URL="your-db-url" \
  style-guide-hub
```

#### Traditional Hosting

```bash
npm run build
npm start
```

## Use Cases

- **Community Management**: Maintain consistent tone across Discord, forums, and documentation
- **Content Teams**: Ensure brand voice consistency across marketing materials
- **Open Source**: Guide contributors on communication style
- **Technical Writing**: Enforce documentation standards
- **Customer Support**: Standardize support responses

## Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see [LICENSE](LICENSE) file for details

## Support

For issues, questions, or contributions, please open an issue on GitHub.

---

Built with ❤️ for creating more welcoming and consistent communities.

## Phase 3 Enhancements

This project has been significantly expanded with production-ready features:

### New Features

#### Multi-Tenancy & User Management
- **Communities**: Full multi-tenant support with member roles (Owner, Admin, Moderator, Member)
- **Users**: User system with role-based access control
- **API Keys**: Secure API access with permission management

#### Analytics & Tracking
- **Check History**: Complete audit trail of all text checks
- **Violation Tracking**: Detailed violation analytics by rule, severity, and time period
- **Usage Metrics**: Track API usage, checking patterns, and performance
- **Analytics Endpoints**: 
  - `GET /api/analytics/violations` - Violation statistics
  - `GET /api/analytics/checks` - Check statistics and trends

#### Versioning & History
- **Style Guide Versions**: Track changes over time with version snapshots
- **Change Notes**: Document what changed in each version
- **Rollback Support**: Restore previous versions when needed

#### Rule Organization
- **Rule Categories**: Organize rules into categories (Inclusivity, Clarity, Professionalism)
- **Rule Templates**: Reusable rule presets for quick guide creation
- **Rule Severity**: ERROR, WARNING, INFO levels for prioritizing violations

#### Infrastructure
- **Event System**: Domain events for extensibility and integration
- **Adapter Pattern**: Pluggable providers for notifications, LLM, and external services
- **Structured Logging**: Contextual logging with proper log levels
- **Metrics Collection**: Built-in observability and monitoring
- **Error Handling**: Centralized error handling with consistent API responses

#### Developer Tools
- **CLI Tool**: Admin commands for database stats, analytics, and maintenance
  ```bash
  npm run cli db:stats
  npm run cli community:list
  npm run cli guide:stats
  npm run cli analytics:top-violations
  ```
- **Enhanced Seed**: Comprehensive demo data with multiple communities and users
- **Docker Support**: Full application containerization
- **Code Formatting**: Prettier integration for consistent code style

### Additional API Endpoints

```
# Communities
POST   /api/communities              # Create community
GET    /api/communities              # List communities
GET    /api/communities/:id          # Get community
PUT    /api/communities/:id          # Update community

# Analytics
GET    /api/analytics/violations     # Violation statistics
GET    /api/analytics/checks         # Check statistics
```

### Extended Database Schema

The database now includes:
- `User` - System users with roles
- `Community` - Multi-tenant communities
- `CommunityMember` - Community membership with roles
- `CheckHistory` - Complete checking audit trail
- `RuleViolation` - Individual violation tracking
- `StyleGuideVersion` - Version history
- `RuleCategory` - Rule organization
- `RuleTemplate` - Reusable rule presets
- `ApiKey` - API access management

### Enhanced Commands

```bash
# Development
npm run dev          # Start dev server
npm run typecheck    # TypeScript checking
npm run format       # Format code with Prettier

# Testing
npm run test              # Run tests
npm run test:watch        # Watch mode
npm run test:coverage     # Coverage report

# Database
npm run db:generate       # Generate Prisma client
npm run db:push          # Push schema to database
npm run db:seed          # Basic seed data
npm run db:seed:enhanced # Comprehensive seed
npm run db:studio        # Open Prisma Studio

# Docker
npm run docker:up:all    # Start all services
npm run docker:logs      # View logs
npm run docker:build     # Build containers

# CLI
npm run cli <command>    # Run admin commands
```

## Documentation

Comprehensive documentation is available in the `docs/` directory:

- **[Phase 3 Overview](docs/PHASE3_OVERVIEW.md)** - Strategic planning and roadmap
- **[Architecture](docs/ARCHITECTURE.md)** - System architecture and design patterns
- **[Integration Recipes](docs/INTEGRATION_RECIPES.md)** - Practical integration examples for:
  - GitHub Actions (PR checks, issue validation)
  - Slack bots (slash commands, event listeners)
  - Discord bots
  - VS Code extensions
  - WordPress plugins
  - Browser extensions
  - CI/CD pipelines (GitLab, Jenkins)
  - And more!

## Integration Examples

See [Integration Recipes](docs/INTEGRATION_RECIPES.md) for complete examples. Quick start:

### GitHub Actions
```yaml
- name: Check PR Description
  run: |
    curl -X POST $STYLE_HUB_URL/api/style/check \
      -H "Authorization: Bearer $API_KEY" \
      -d '{"text": "$PR_BODY"}'
```

### Slack Bot
```javascript
app.command('/check-style', async ({ command, respond }) => {
  const result = await checkStyle(command.text)
  await respond(`Found ${result.suggestions.length} suggestions`)
})
```

### VS Code Extension
```typescript
vscode.commands.registerCommand('styleGuide.check', async () => {
  const text = editor.document.getText()
  const result = await checkStyle(text)
  // Show diagnostics
})
```

## Extensibility

### Event System

Subscribe to domain events:

```typescript
import { eventBus } from '@/lib/events/event-bus'

eventBus.on('text.checked', async (event) => {
  console.log(`Checked text with ${event.violationCount} violations`)
  // Trigger workflows, send notifications, etc.
})
```

### Custom Adapters

Implement custom adapters for external services:

```typescript
import { INotificationAdapter } from '@/lib/adapters'

class CustomNotificationAdapter implements INotificationAdapter {
  async send(payload: NotificationPayload) {
    // Your custom logic
  }
}

adapters.setNotificationAdapter(new CustomNotificationAdapter())
```

## Production Deployment

### Environment Variables

Required for production:

```env
DATABASE_URL=postgresql://user:password@host:5432/dbname
NODE_ENV=production

# Optional
OPENAI_API_KEY=sk-...              # For LLM features
NOTIFICATION_WEBHOOK_URL=https://... # For notifications
```

### Docker Deployment

Full stack with Docker Compose:

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f app

# Run migrations
docker-compose exec app npx prisma migrate deploy

# Seed database
docker-compose exec app npm run db:seed:enhanced
```

### Health Checks

Monitor application health:

```bash
# Check database connection
npm run cli db:stats

# View recent activity
npm run cli analytics:top-violations
```

## Demo Data

After running `npm run db:seed:enhanced`:

**Demo Accounts:**
- Alice (Admin): alice@example.com
- Bob (Moderator): bob@example.com
- Carol (Member): carol@example.com

**Communities:**
- `tech-writers` - Technical Writers Community
- `open-source` - Open Source Contributors

**Style Guides:**
- Welcoming Community Guidelines (published)
- Technical Documentation Standards (published)

**Features to Explore:**
- Check text with multiple guides
- View violation analytics
- Browse rule categories
- Examine check history
- Test API with provided keys

## Performance & Scale

The system is designed for production use:

- Indexed database queries for performance
- Connection pooling via Prisma
- Event-driven architecture for extensibility
- Stateless API design for horizontal scaling
- Metrics collection for monitoring
- Structured logging for debugging

## Future Roadmap

See [CHANGELOG.md](CHANGELOG.md) for detailed version history and upcoming features:

- **v0.3.0**: Real-time analytics dashboards, trend analysis
- **v0.4.0**: Real-time collaboration, approval workflows
- **v0.5.0**: Advanced LLM integration, pattern learning
- **v1.0.0**: Full authentication, rate limiting, caching, search

