import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Starting enhanced seed...')

  // Create users
  console.log('👤 Creating users...')
  const alice = await prisma.user.create({
    data: {
      email: 'alice@example.com',
      name: 'Alice Johnson',
      role: 'ADMIN',
    },
  })

  const bob = await prisma.user.create({
    data: {
      email: 'bob@example.com',
      name: 'Bob Smith',
      role: 'MODERATOR',
    },
  })

  const carol = await prisma.user.create({
    data: {
      email: 'carol@example.com',
      name: 'Carol Williams',
      role: 'MEMBER',
    },
  })

  console.log(`✅ Created ${3} users`)

  // Create communities
  console.log('🏘️  Creating communities...')
  const techCommunity = await prisma.community.create({
    data: {
      slug: 'tech-writers',
      name: 'Technical Writers Community',
      description: 'A community for technical documentation professionals',
      status: 'ACTIVE',
      settings: JSON.stringify({
        allowPublicGuides: true,
        requireApproval: false,
      }),
      members: {
        create: [
          { userId: alice.id, role: 'OWNER' },
          { userId: bob.id, role: 'ADMIN' },
          { userId: carol.id, role: 'MEMBER' },
        ],
      },
    },
  })

  const openSourceCommunity = await prisma.community.create({
    data: {
      slug: 'open-source',
      name: 'Open Source Contributors',
      description: 'Fostering welcoming communication in open source projects',
      status: 'ACTIVE',
      members: {
        create: [
          { userId: bob.id, role: 'OWNER' },
          { userId: carol.id, role: 'MODERATOR' },
        ],
      },
    },
  })

  console.log(`✅ Created ${2} communities`)

  // Create rule categories
  console.log('📁 Creating rule categories...')
  const inclusivityCategory = await prisma.ruleCategory.create({
    data: {
      name: 'Inclusivity',
      description: 'Rules promoting inclusive language',
      color: '#10B981',
      icon: 'users',
      sortOrder: 1,
    },
  })

  const clarityCategory = await prisma.ruleCategory.create({
    data: {
      name: 'Clarity',
      description: 'Rules improving text clarity',
      color: '#3B82F6',
      icon: 'lightbulb',
      sortOrder: 2,
    },
  })

  const professionalismCategory = await prisma.ruleCategory.create({
    data: {
      name: 'Professionalism',
      description: 'Rules maintaining professional tone',
      color: '#8B5CF6',
      icon: 'briefcase',
      sortOrder: 3,
    },
  })

  console.log(`✅ Created ${3} rule categories`)

  // Create style guides
  console.log('📚 Creating style guides...')
  const welcomingGuide = await prisma.styleGuide.create({
    data: {
      communityId: openSourceCommunity.id,
      createdById: bob.id,
      title: 'Welcoming Community Guidelines',
      descriptionMarkdown: `# Welcoming Community Style Guide

This guide helps maintain a warm, inclusive, and professional tone across all community communications.

## Principles
- Be welcoming and inclusive
- Use clear, jargon-free language
- Maintain professionalism while being friendly`,
      status: 'PUBLISHED',
      isActive: true,
      publishedAt: new Date(),
    },
  })

  const techDocsGuide = await prisma.styleGuide.create({
    data: {
      communityId: techCommunity.id,
      createdById: alice.id,
      title: 'Technical Documentation Standards',
      descriptionMarkdown: `# Technical Documentation Standards

Guidelines for clear, consistent technical writing.

## Principles
- Be precise and accurate
- Use consistent terminology
- Write for clarity`,
      status: 'PUBLISHED',
      isActive: true,
      publishedAt: new Date(),
    },
  })

  console.log(`✅ Created ${2} style guides`)

  // Create rules for welcoming guide
  console.log('📏 Creating style rules...')
  const welcomingRules = [
    {
      guideId: welcomingGuide.id,
      categoryId: inclusivityCategory.id,
      ruleType: 'avoid_phrase' as const,
      severity: 'WARNING' as const,
      patternJson: JSON.stringify({
        phrases: ['guys', 'hey guys', 'you guys'],
        reason: 'Use gender-neutral alternatives like "everyone", "folks", or "team"',
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Hey guys, welcome to the community!',
      exampleGoodMarkdown: 'Hey everyone, welcome to the community!',
      isEnabled: true,
      sortOrder: 1,
    },
    {
      guideId: welcomingGuide.id,
      categoryId: clarityCategory.id,
      ruleType: 'preferred_phrase' as const,
      severity: 'INFO' as const,
      patternJson: JSON.stringify({
        avoid: ['just', 'simply', 'obviously', 'clearly'],
        prefer: 'Remove these minimizing words that can seem dismissive',
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Just click the button to start.',
      exampleGoodMarkdown: 'Click the button to start.',
      isEnabled: true,
      sortOrder: 2,
    },
    {
      guideId: welcomingGuide.id,
      categoryId: professionalismCategory.id,
      ruleType: 'avoid_phrase' as const,
      severity: 'ERROR' as const,
      patternJson: JSON.stringify({
        phrases: ['stupid', 'dumb', 'idiotic', 'crazy', 'insane'],
        reason: 'Avoid dismissive or ableist language',
        caseSensitive: false,
      }),
      exampleBadMarkdown: "That's a stupid question.",
      exampleGoodMarkdown: 'Let me help clarify that.',
      isEnabled: true,
      sortOrder: 3,
    },
    {
      guideId: welcomingGuide.id,
      categoryId: inclusivityCategory.id,
      ruleType: 'preferred_phrase' as const,
      severity: 'WARNING' as const,
      patternJson: JSON.stringify({
        avoid: ['whitelist', 'blacklist', 'master', 'slave'],
        prefer: ['allowlist', 'denylist', 'primary', 'secondary'],
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Add the domain to the whitelist.',
      exampleGoodMarkdown: 'Add the domain to the allowlist.',
      isEnabled: true,
      sortOrder: 4,
    },
    {
      guideId: welcomingGuide.id,
      categoryId: professionalismCategory.id,
      ruleType: 'formatting' as const,
      severity: 'INFO' as const,
      patternJson: JSON.stringify({
        pattern: '\\b[A-Z]{3,}\\b',
        description: 'Avoid excessive use of ALL CAPS (use for acronyms only)',
        flags: 'g',
      }),
      exampleBadMarkdown: 'THIS IS VERY IMPORTANT!',
      exampleGoodMarkdown: 'This is very important.',
      isEnabled: true,
      sortOrder: 5,
    },
  ]

  for (const rule of welcomingRules) {
    await prisma.styleRule.create({ data: rule })
  }

  // Create rules for tech docs guide
  const techRules = [
    {
      guideId: techDocsGuide.id,
      categoryId: clarityCategory.id,
      ruleType: 'preferred_phrase' as const,
      severity: 'INFO' as const,
      patternJson: JSON.stringify({
        avoid: ['e.g.', 'i.e.', 'etc.'],
        prefer: ['for example', 'that is', 'and so on'],
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Use version control systems, e.g., Git.',
      exampleGoodMarkdown: 'Use version control systems, for example, Git.',
      isEnabled: true,
      sortOrder: 1,
    },
    {
      guideId: techDocsGuide.id,
      categoryId: clarityCategory.id,
      ruleType: 'tone_principle' as const,
      severity: 'INFO' as const,
      patternJson: JSON.stringify({
        principle: 'Use active voice for clearer instructions',
        keywords: ['it should be noted', 'it is recommended', 'it can be seen'],
        description: 'Prefer direct, active instructions',
      }),
      exampleBadMarkdown: 'It should be noted that the system will restart.',
      exampleGoodMarkdown: 'The system will restart.',
      isEnabled: true,
      sortOrder: 2,
    },
    {
      guideId: techDocsGuide.id,
      categoryId: clarityCategory.id,
      ruleType: 'preferred_phrase' as const,
      severity: 'WARNING' as const,
      patternJson: JSON.stringify({
        avoid: ['please', 'kindly'],
        prefer: 'Use direct imperative statements in technical documentation',
        caseSensitive: false,
      }),
      exampleBadMarkdown: 'Please run the installation script.',
      exampleGoodMarkdown: 'Run the installation script.',
      isEnabled: true,
      sortOrder: 3,
    },
  ]

  for (const rule of techRules) {
    await prisma.styleRule.create({ data: rule })
  }

  console.log(`✅ Created ${welcomingRules.length + techRules.length} style rules`)

  // Create rule templates
  console.log('📋 Creating rule templates...')
  await prisma.ruleTemplate.create({
    data: {
      name: 'Basic Inclusivity Pack',
      description: 'Essential rules for inclusive language',
      category: 'inclusivity',
      tags: ['starter', 'inclusivity', 'gender-neutral'],
      rulesJson: JSON.stringify([
        {
          ruleType: 'avoid_phrase',
          severity: 'WARNING',
          patternJson: JSON.stringify({
            phrases: ['guys', 'hey guys'],
            reason: 'Use gender-neutral alternatives',
            caseSensitive: false,
          }),
        },
        {
          ruleType: 'preferred_phrase',
          severity: 'WARNING',
          patternJson: JSON.stringify({
            avoid: ['whitelist', 'blacklist'],
            prefer: ['allowlist', 'denylist'],
            caseSensitive: false,
          }),
        },
      ]),
      isPublic: true,
      usageCount: 15,
    },
  })

  await prisma.ruleTemplate.create({
    data: {
      name: 'Professional Tone Pack',
      description: 'Rules for maintaining professional communication',
      category: 'professionalism',
      tags: ['professional', 'tone', 'business'],
      rulesJson: JSON.stringify([
        {
          ruleType: 'avoid_phrase',
          severity: 'ERROR',
          patternJson: JSON.stringify({
            phrases: ['stupid', 'dumb', 'idiotic'],
            reason: 'Avoid dismissive language',
            caseSensitive: false,
          }),
        },
        {
          ruleType: 'formatting',
          severity: 'INFO',
          patternJson: JSON.stringify({
            pattern: '\\b[A-Z]{3,}\\b',
            description: 'Avoid excessive ALL CAPS',
            flags: 'g',
          }),
        },
      ]),
      isPublic: true,
      usageCount: 23,
    },
  })

  console.log(`✅ Created ${2} rule templates`)

  // Create sample check history
  console.log('📊 Creating check history samples...')
  const sampleTexts = [
    'Hey guys, just wanted to share this with you all!',
    'The API documentation clearly shows how to whitelist domains.',
    'URGENT: Please review this ASAP!',
    'Everyone, welcome to our community! Feel free to ask questions.',
    'Run the installation script to set up your environment.',
  ]

  for (const text of sampleTexts) {
    const checkHistory = await prisma.checkHistory.create({
      data: {
        guideId: welcomingGuide.id,
        userId: carol.id,
        text,
        textHash: require('crypto').createHash('sha256').update(text).digest('hex'),
        suggestionsJson: JSON.stringify([]),
        violationCount: 0,
        source: 'seed',
      },
    })
  }

  console.log(`✅ Created ${sampleTexts.length} check history entries`)

  // Create style guide versions
  console.log('🔄 Creating guide versions...')
  await prisma.styleGuideVersion.create({
    data: {
      guideId: welcomingGuide.id,
      version: 1,
      title: welcomingGuide.title,
      descriptionMarkdown: welcomingGuide.descriptionMarkdown,
      rulesSnapshot: JSON.stringify(welcomingRules),
      changeNote: 'Initial version',
    },
  })

  await prisma.styleGuideVersion.create({
    data: {
      guideId: techDocsGuide.id,
      version: 1,
      title: techDocsGuide.title,
      descriptionMarkdown: techDocsGuide.descriptionMarkdown,
      rulesSnapshot: JSON.stringify(techRules),
      changeNote: 'Initial version',
    },
  })

  console.log(`✅ Created ${2} guide versions`)

  // Create API keys
  console.log('🔑 Creating API keys...')
  await prisma.apiKey.create({
    data: {
      userId: alice.id,
      name: 'Production API Key',
      key: 'sk_test_' + require('crypto').randomBytes(32).toString('hex'),
      permissions: ['check:text', 'guide:read', 'guide:write'],
      isActive: true,
    },
  })

  await prisma.apiKey.create({
    data: {
      userId: bob.id,
      name: 'Development API Key',
      key: 'sk_dev_' + require('crypto').randomBytes(32).toString('hex'),
      permissions: ['check:text', 'guide:read'],
      isActive: true,
    },
  })

  console.log(`✅ Created ${2} API keys`)

  console.log('🎉 Enhanced seed completed!')
  console.log('\n📊 Summary:')
  console.log(`- Users: ${await prisma.user.count()}`)
  console.log(`- Communities: ${await prisma.community.count()}`)
  console.log(`- Community Members: ${await prisma.communityMember.count()}`)
  console.log(`- Style Guides: ${await prisma.styleGuide.count()}`)
  console.log(`- Style Rules: ${await prisma.styleRule.count()}`)
  console.log(`- Rule Categories: ${await prisma.ruleCategory.count()}`)
  console.log(`- Rule Templates: ${await prisma.ruleTemplate.count()}`)
  console.log(`- Check History: ${await prisma.checkHistory.count()}`)
  console.log(`- API Keys: ${await prisma.apiKey.count()}`)
  console.log('\n🔗 Demo Accounts:')
  console.log(`- Alice (Admin): alice@example.com`)
  console.log(`- Bob (Moderator): bob@example.com`)
  console.log(`- Carol (Member): carol@example.com`)
  console.log('\n🏘️  Communities:')
  console.log(`- tech-writers: ${techCommunity.id}`)
  console.log(`- open-source: ${openSourceCommunity.id}`)
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
