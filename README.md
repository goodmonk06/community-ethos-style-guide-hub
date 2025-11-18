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
