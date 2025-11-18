import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting seed...')

  // Create a sample style guide
  const guide = await prisma.styleGuide.create({
    data: {
      communityId: 'demo-community',
      title: 'Welcoming Community Guidelines',
      descriptionMarkdown: `# Welcoming Community Style Guide

This guide helps maintain a warm, inclusive, and professional tone across all community communications.

## Principles
- Be welcoming and inclusive
- Use clear, jargon-free language
- Maintain professionalism while being friendly
`,
    },
  })

  console.log('✅ Created style guide:', guide.title)

  // Create sample rules
  const rules = [
    {
      guideId: guide.id,
      ruleType: 'avoid_phrase' as const,
      patternJson: JSON.stringify({
        phrases: ['guys', 'hey guys', 'you guys'],
        reason: 'Use gender-neutral alternatives',
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Hey guys, welcome to the community!',
      exampleGoodMarkdown: 'Hey everyone, welcome to the community!',
    },
    {
      guideId: guide.id,
      ruleType: 'preferred_phrase' as const,
      patternJson: JSON.stringify({
        avoid: ['just', 'simply', 'obviously', 'clearly'],
        prefer: 'Remove these minimizing words',
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Just click the button to start.',
      exampleGoodMarkdown: 'Click the button to start.',
    },
    {
      guideId: guide.id,
      ruleType: 'avoid_phrase' as const,
      patternJson: JSON.stringify({
        phrases: ['stupid', 'dumb', 'idiotic', 'crazy'],
        reason: 'Avoid dismissive or ableist language',
        caseSensitive: false,
      }),
      exampleBadMarkdown: "That's a stupid question.",
      exampleGoodMarkdown: 'Let me help clarify that.',
    },
    {
      guideId: guide.id,
      ruleType: 'tone_principle' as const,
      patternJson: JSON.stringify({
        principle: 'Use active voice',
        keywords: ['be sure to', 'make sure', 'please note'],
        description: 'Prefer direct, active instructions',
      }),
      exampleBadMarkdown: 'It should be noted that the system will restart.',
      exampleGoodMarkdown: 'The system will restart.',
    },
    {
      guideId: guide.id,
      ruleType: 'preferred_phrase' as const,
      patternJson: JSON.stringify({
        avoid: ['whitelist', 'blacklist'],
        prefer: ['allowlist', 'denylist'],
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Add the domain to the whitelist.',
      exampleGoodMarkdown: 'Add the domain to the allowlist.',
    },
    {
      guideId: guide.id,
      ruleType: 'formatting' as const,
      patternJson: JSON.stringify({
        pattern: '\\b[A-Z]{2,}\\b',
        description: 'Avoid excessive use of ALL CAPS',
        flags: 'g',
      }),
      exampleBadMarkdown: 'THIS IS VERY IMPORTANT!',
      exampleGoodMarkdown: 'This is very important.',
    },
  ]

  for (const rule of rules) {
    await prisma.styleRule.create({ data: rule })
  }

  console.log(`✅ Created ${rules.length} style rules`)

  // Create another style guide for technical documentation
  const techGuide = await prisma.styleGuide.create({
    data: {
      communityId: 'demo-community',
      title: 'Technical Documentation Standards',
      descriptionMarkdown: `# Technical Documentation Standards

Guidelines for clear, consistent technical writing.

## Principles
- Be precise and accurate
- Use consistent terminology
- Write for clarity
`,
    },
  })

  console.log('✅ Created style guide:', techGuide.title)

  const techRules = [
    {
      guideId: techGuide.id,
      ruleType: 'preferred_phrase' as const,
      patternJson: JSON.stringify({
        avoid: ['e.g.', 'i.e.'],
        prefer: ['for example', 'that is'],
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Use version control systems, e.g., Git.',
      exampleGoodMarkdown: 'Use version control systems, for example, Git.',
    },
    {
      guideId: techGuide.id,
      ruleType: 'formatting' as const,
      patternJson: JSON.stringify({
        pattern: '`[^`]+`\\s+and\\s+`[^`]+`',
        description: 'Use commas before "and" in lists of code terms',
        flags: 'g',
      }),
      exampleBadMarkdown: 'Install `npm` and `node`.',
      exampleGoodMarkdown: 'Install `npm`, and `node`.',
    },
  ]

  for (const rule of techRules) {
    await prisma.styleRule.create({ data: rule })
  }

  console.log(`✅ Created ${techRules.length} technical rules`)
  console.log('🎉 Seed completed!')
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
