#!/usr/bin/env tsx

/**
 * CLI tool for Style Guide Hub administration
 */

import { prisma } from '../lib/prisma'
import { communityService } from '../lib/services/community-service'

const commands = {
  'db:stats': async () => {
    console.log('📊 Database Statistics\n')

    const stats = {
      users: await prisma.user.count(),
      communities: await prisma.community.count(),
      guides: await prisma.styleGuide.count(),
      rules: await prisma.styleRule.count(),
      checks: await prisma.checkHistory.count(),
      violations: await prisma.ruleViolation.count(),
    }

    Object.entries(stats).forEach(([key, value]) => {
      console.log(`${key.padEnd(15)}: ${value}`)
    })
  },

  'db:reset': async () => {
    console.log('⚠️  This will delete ALL data. Are you sure? (not implemented for safety)')
    console.log('Run `npx prisma migrate reset` instead')
  },

  'community:list': async () => {
    const communities = await prisma.community.findMany({
      include: {
        _count: {
          select: {
            members: true,
            guides: true,
          },
        },
      },
    })

    console.log('\n🏘️  Communities:\n')
    communities.forEach((c) => {
      console.log(`${c.name} (${c.slug})`)
      console.log(`  ID: ${c.id}`)
      console.log(`  Status: ${c.status}`)
      console.log(`  Members: ${c._count.members}`)
      console.log(`  Guides: ${c._count.guides}`)
      console.log(`  Created: ${c.createdAt.toISOString()}`)
      console.log('')
    })
  },

  'guide:stats': async () => {
    const guides = await prisma.styleGuide.findMany({
      include: {
        community: true,
        _count: {
          select: {
            rules: true,
            checkHistory: true,
          },
        },
      },
    })

    console.log('\n📚 Style Guides:\n')
    guides.forEach((g) => {
      console.log(`${g.title}`)
      console.log(`  Community: ${g.community.name}`)
      console.log(`  Status: ${g.status}`)
      console.log(`  Rules: ${g._count.rules}`)
      console.log(`  Checks: ${g._count.checkHistory}`)
      console.log('')
    })
  },

  'analytics:top-violations': async () => {
    const violations = await prisma.ruleViolation.groupBy({
      by: ['ruleId'],
      _count: {
        id: true,
      },
      orderBy: {
        _count: {
          id: 'desc',
        },
      },
      take: 10,
    })

    const ruleIds = violations.map((v) => v.ruleId)
    const rules = await prisma.styleRule.findMany({
      where: { id: { in: ruleIds } },
      include: {
        guide: {
          select: {
            title: true,
          },
        },
      },
    })

    const ruleMap = new Map(rules.map((r) => [r.id, r]))

    console.log('\n🔍 Top 10 Rule Violations:\n')
    violations.forEach((v, i) => {
      const rule = ruleMap.get(v.ruleId)
      console.log(`${i + 1}. ${rule?.ruleType} - ${rule?.guide.title}`)
      console.log(`   Violations: ${v._count.id}`)
      console.log('')
    })
  },

  'help': async () => {
    console.log(`
🎨 Style Guide Hub CLI

Available Commands:
  db:stats                    Show database statistics
  community:list              List all communities
  guide:stats                 Show guide statistics
  analytics:top-violations    Show most common violations
  help                        Show this help message

Usage:
  npm run cli <command>
  or
  tsx src/cli/index.ts <command>
`)
  },
}

async function main() {
  const command = process.argv[2] || 'help'

  if (!commands[command as keyof typeof commands]) {
    console.error(`❌ Unknown command: ${command}`)
    await commands.help()
    process.exit(1)
  }

  try {
    await commands[command as keyof typeof commands]()
  } catch (error) {
    console.error('❌ Command failed:', error)
    process.exit(1)
  } finally {
    await prisma.$disconnect()
  }
}

main()
