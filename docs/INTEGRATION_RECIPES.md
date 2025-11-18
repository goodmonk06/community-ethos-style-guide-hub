# Integration Recipes

This document provides practical recipes for integrating the Style Guide Hub with common systems and workflows.

## Table of Contents

- [GitHub Integration](#github-integration)
- [Slack Integration](#slack-integration)
- [Discord Bot](#discord-bot)
- [VS Code Extension](#vs-code-extension)
- [Content Management Systems](#content-management-systems)
- [CI/CD Pipelines](#cicd-pipelines)
- [Browser Extension](#browser-extension)
- [Webhook Integration](#webhook-integration)

## GitHub Integration

### Pull Request Checker

Check PR descriptions and comments against style guidelines:

```yaml
# .github/workflows/style-check.yml
name: Style Check
on:
  pull_request:
    types: [opened, edited]

jobs:
  check-style:
    runs-on: ubuntu-latest
    steps:
      - name: Check PR Description
        run: |
          PR_BODY=$(gh pr view ${{ github.event.pull_request.number }} \
            --json body -q .body)

          RESULT=$(curl -X POST ${{ secrets.STYLE_HUB_URL }}/api/style/check \
            -H "Authorization: Bearer ${{ secrets.STYLE_HUB_KEY }}" \
            -H "Content-Type: application/json" \
            -d "{\"text\": $(echo "$PR_BODY" | jq -R -s .), \"source\": \"github-pr\"}")

          VIOLATIONS=$(echo $RESULT | jq '.suggestions | length')

          if [ $VIOLATIONS -gt 0 ]; then
            echo "Found $VIOLATIONS style violations:"
            echo $RESULT | jq '.suggestions[] | "- \(.message) at position \(.startIndex)"'
            exit 1
          fi
```

### Issue Template Validation

```javascript
// scripts/validate-issue.js
const fetch = require('node-fetch')

async function validateIssue(issueBody) {
  const response = await fetch(process.env.STYLE_HUB_URL + '/api/style/check', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.STYLE_HUB_KEY}`,
    },
    body: JSON.stringify({
      text: issueBody,
      source: 'github-issue',
    }),
  })

  const result = await response.json()
  return result.suggestions
}
```

## Slack Integration

### Slash Command

```javascript
// slack-bot/commands/check.js
app.command('/check-style', async ({ command, ack, respond }) => {
  await ack()

  const response = await fetch(STYLE_HUB_URL + '/api/style/check', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: command.text,
      source: 'slack',
    }),
  })

  const result = await response.json()

  if (result.suggestions.length === 0) {
    await respond('✅ No style issues found!')
  } else {
    const message = result.suggestions
      .map(
        (s) =>
          `• ${s.message}\n  _"${s.originalText}"_ → _"${s.suggestedText || 'remove'}"_`
      )
      .join('\n\n')

    await respond({
      text: `Found ${result.suggestions.length} style suggestions:`,
      blocks: [
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: message,
          },
        },
      ],
    })
  }
})
```

### Event Listener

Listen for messages and provide suggestions:

```javascript
app.message(async ({ message, say }) => {
  // Only check messages over 50 characters
  if (message.text.length < 50) return

  const result = await checkStyle(message.text)

  if (result.suggestions.length > 2) {
    await say({
      thread_ts: message.ts,
      text: `💡 Style tip: ${result.suggestions[0].message}`,
    })
  }
})
```

## Discord Bot

### Command Handler

```javascript
// discord-bot/commands/style.js
const { SlashCommandBuilder } = require('discord.js')

module.exports = {
  data: new SlashCommandBuilder()
    .setName('style')
    .setDescription('Check text against style guidelines')
    .addStringOption((option) =>
      option.setName('text').setDescription('Text to check').setRequired(true)
    ),

  async execute(interaction) {
    const text = interaction.options.getString('text')

    const response = await fetch(process.env.STYLE_HUB_URL + '/api/style/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source: 'discord' }),
    })

    const result = await response.json()

    if (result.suggestions.length === 0) {
      await interaction.reply('✅ No style issues found!')
    } else {
      const embed = {
        color: 0xffaa00,
        title: `Found ${result.suggestions.length} style suggestions`,
        fields: result.suggestions.slice(0, 5).map((s) => ({
          name: s.ruleType,
          value: `${s.message}\n\`${s.originalText}\` → \`${s.suggestedText || 'remove'}\``,
        })),
      }

      await interaction.reply({ embeds: [embed] })
    }
  },
}
```

## VS Code Extension

### Extension API

```typescript
// vscode-extension/src/extension.ts
import * as vscode from 'vscode'

export function activate(context: vscode.ExtensionContext) {
  const command = vscode.commands.registerCommand('styleGuide.check', async () => {
    const editor = vscode.window.activeTextEditor
    if (!editor) return

    const text = editor.document.getText()

    const result = await checkStyle(text)

    if (result.suggestions.length > 0) {
      // Show diagnostics
      const diagnostics = result.suggestions.map((s) => {
        const range = new vscode.Range(
          editor.document.positionAt(s.startIndex),
          editor.document.positionAt(s.endIndex)
        )

        return new vscode.Diagnostic(range, s.message, vscode.DiagnosticSeverity.Warning)
      })

      diagnosticCollection.set(editor.document.uri, diagnostics)
    }
  })

  context.subscriptions.push(command)
}
```

## Content Management Systems

### WordPress Plugin

```php
<?php
// wordpress-plugin/style-guide-checker.php

add_filter('content_save_pre', 'check_content_style', 10, 1);

function check_content_style($content) {
    $api_url = get_option('style_hub_url') . '/api/style/check';
    $api_key = get_option('style_hub_key');

    $response = wp_remote_post($api_url, array(
        'headers' => array(
            'Content-Type' => 'application/json',
            'Authorization' => 'Bearer ' . $api_key
        ),
        'body' => json_encode(array(
            'text' => $content,
            'source' => 'wordpress'
        ))
    ));

    $result = json_decode(wp_remote_retrieve_body($response), true);

    if (count($result['suggestions']) > 5) {
        // Show admin notice
        add_settings_error(
            'style_check',
            'style_warnings',
            sprintf('Found %d style suggestions. Please review.',
                count($result['suggestions'])),
            'warning'
        );
    }

    return $content;
}
```

### Notion Integration

```javascript
// notion-integration/check-page.js
const { Client } = require('@notionhq/client')

const notion = new Client({ auth: process.env.NOTION_KEY })

async function checkNotionPage(pageId) {
  // Get page content
  const blocks = await notion.blocks.children.list({ block_id: pageId })

  const text = blocks.results
    .filter((block) => block.type === 'paragraph')
    .map((block) => block.paragraph.rich_text.map((t) => t.plain_text).join(''))
    .join('\n')

  // Check style
  const result = await checkStyle(text)

  // Add comment with suggestions
  if (result.suggestions.length > 0) {
    await notion.comments.create({
      parent: { page_id: pageId },
      rich_text: [
        {
          text: {
            content: `Style suggestions:\n${result.suggestions.map((s) => `- ${s.message}`).join('\n')}`,
          },
        },
      ],
    })
  }
}
```

## CI/CD Pipelines

### GitLab CI

```yaml
# .gitlab-ci.yml
style-check:
  stage: test
  script:
    - |
      FILES=$(git diff --name-only $CI_COMMIT_BEFORE_SHA $CI_COMMIT_SHA | grep -E '\.(md|txt)$')
      for file in $FILES; do
        CONTENT=$(cat $file)
        RESULT=$(curl -X POST $STYLE_HUB_URL/api/style/check \
          -H "Content-Type: application/json" \
          -d "{\"text\": $(echo "$CONTENT" | jq -R -s .)}")

        VIOLATIONS=$(echo $RESULT | jq '.suggestions | length')
        if [ $VIOLATIONS -gt 0 ]; then
          echo "Style violations in $file"
          echo $RESULT | jq '.suggestions'
          exit 1
        fi
      done
```

### Jenkins Pipeline

```groovy
// Jenkinsfile
pipeline {
    agent any
    stages {
        stage('Style Check') {
            steps {
                script {
                    def files = sh(
                        script: "git diff --name-only HEAD~1 HEAD | grep -E '\\.(md|txt)\$'",
                        returnStdout: true
                    ).trim().split('\n')

                    files.each { file ->
                        def content = readFile(file)
                        def response = httpRequest(
                            url: "${STYLE_HUB_URL}/api/style/check",
                            httpMode: 'POST',
                            contentType: 'APPLICATION_JSON',
                            requestBody: """{"text": "${content.replace('"', '\\"')}"}"""
                        )

                        def result = readJSON text: response.content
                        if (result.suggestions.size() > 0) {
                            error "Style violations found in ${file}"
                        }
                    }
                }
            }
        }
    }
}
```

## Browser Extension

### Chrome Extension

```javascript
// chrome-extension/content.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'checkStyle') {
    const text = window.getSelection().toString() || document.body.innerText

    fetch(STYLE_HUB_URL + '/api/style/check', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, source: 'browser-extension' }),
    })
      .then((res) => res.json())
      .then((result) => {
        if (result.suggestions.length > 0) {
          // Highlight violations
          highlightViolations(result.suggestions)
        }
        sendResponse({ success: true })
      })
  }
  return true
})
```

## Webhook Integration

### Receiving Webhooks

```javascript
// webhook-handler/index.js
app.post('/webhook/style-checked', async (req, res) => {
  const { event, checkHistoryId, violationCount } = req.body

  if (event === 'text.checked' && violationCount > 10) {
    // Alert team
    await sendSlackNotification({
      channel: '#content-quality',
      text: `⚠️ High violation count detected: ${violationCount} violations`,
      link: `${STYLE_HUB_URL}/checks/${checkHistoryId}`,
    })
  }

  res.json({ received: true })
})
```

### Sending Custom Events

```javascript
// Extend event bus to send webhooks
eventBus.on('guide.published', async (event) => {
  await fetch(process.env.WEBHOOK_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      event: 'guide.published',
      guideId: event.guideId,
      title: event.title,
      timestamp: event.timestamp,
    }),
  })
})
```

## API Client Libraries

### Node.js/TypeScript

```typescript
// style-hub-client/index.ts
export class StyleHubClient {
  constructor(private apiUrl: string, private apiKey: string) {}

  async checkText(text: string, guideId?: string) {
    const response = await fetch(`${this.apiUrl}/api/style/check`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({ text, guideId }),
    })

    return await response.json()
  }

  async getGuides(communityId?: string) {
    const url = new URL(`${this.apiUrl}/api/guides`)
    if (communityId) url.searchParams.set('communityId', communityId)

    const response = await fetch(url.toString(), {
      headers: { Authorization: `Bearer ${this.apiKey}` },
    })

    return await response.json()
  }
}

// Usage
const client = new StyleHubClient(process.env.STYLE_HUB_URL!, process.env.STYLE_HUB_KEY!)
const result = await client.checkText('Your text here')
```

### Python

```python
# style_hub_client.py
import requests

class StyleHubClient:
    def __init__(self, api_url, api_key):
        self.api_url = api_url
        self.api_key = api_key

    def check_text(self, text, guide_id=None):
        response = requests.post(
            f"{self.api_url}/api/style/check",
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {self.api_key}"
            },
            json={"text": text, "guideId": guide_id}
        )
        return response.json()

# Usage
client = StyleHubClient(
    os.getenv("STYLE_HUB_URL"),
    os.getenv("STYLE_HUB_KEY")
)
result = client.check_text("Your text here")
```

## Best Practices

1. **Error Handling**: Always handle API errors gracefully
2. **Rate Limiting**: Implement client-side rate limiting
3. **Caching**: Cache guide data to reduce API calls
4. **Batch Processing**: Check multiple texts in batches when possible
5. **Async Operations**: Use asynchronous checking for better UX
6. **User Feedback**: Provide clear feedback on style suggestions
7. **Configuration**: Make API URLs and keys configurable
8. **Monitoring**: Log integration errors and usage patterns
9. **Security**: Never expose API keys in client-side code
10. **Versioning**: Version your integrations for easier updates
