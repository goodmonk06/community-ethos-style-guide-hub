'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import ReactMarkdown from 'react-markdown'

interface StyleGuide {
  id: string
  title: string
  communityId: string
  descriptionMarkdown: string
  createdAt: string
  rules: StyleRule[]
}

interface StyleRule {
  id: string
  ruleType: string
  patternJson: string
  exampleGoodMarkdown: string | null
  exampleBadMarkdown: string | null
  createdAt: string
}

export default function GuideDetailPage() {
  const params = useParams()
  const router = useRouter()
  const [guide, setGuide] = useState<StyleGuide | null>(null)
  const [loading, setLoading] = useState(true)
  const [showAddRule, setShowAddRule] = useState(false)
  const [newRule, setNewRule] = useState({
    ruleType: 'avoid_phrase' as const,
    patternJson: '',
    exampleGoodMarkdown: '',
    exampleBadMarkdown: '',
  })

  useEffect(() => {
    if (params.id) {
      fetchGuide()
    }
  }, [params.id])

  const fetchGuide = async () => {
    try {
      const response = await fetch(`/api/guides/${params.id}`)
      const data = await response.json()
      setGuide(data)
    } catch (error) {
      console.error('Failed to fetch guide:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch(`/api/guides/${params.id}/rules`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRule),
      })
      if (response.ok) {
        setShowAddRule(false)
        setNewRule({
          ruleType: 'avoid_phrase',
          patternJson: '',
          exampleGoodMarkdown: '',
          exampleBadMarkdown: '',
        })
        fetchGuide()
      }
    } catch (error) {
      console.error('Failed to add rule:', error)
    }
  }

  const handleDeleteRule = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this rule?')) return

    try {
      const response = await fetch(`/api/rules/${ruleId}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        fetchGuide()
      }
    } catch (error) {
      console.error('Failed to delete rule:', error)
    }
  }

  const handleDeleteGuide = async () => {
    if (!confirm('Are you sure you want to delete this guide and all its rules?'))
      return

    try {
      const response = await fetch(`/api/guides/${params.id}`, {
        method: 'DELETE',
      })
      if (response.ok) {
        router.push('/guides')
      }
    } catch (error) {
      console.error('Failed to delete guide:', error)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <p>Loading...</p>
        </div>
      </div>
    )
  }

  if (!guide) {
    return (
      <div className="min-h-screen p-8">
        <div className="max-w-6xl mx-auto">
          <p>Guide not found</p>
          <Link href="/guides" className="text-blue-500 hover:underline">
            ← Back to guides
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <Link href="/guides" className="text-blue-500 hover:underline mb-4 block">
          ← Back to guides
        </Link>

        <div className="mb-8">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h1 className="text-4xl font-bold mb-2">{guide.title}</h1>
              <p className="text-gray-600 dark:text-gray-400">
                Community: {guide.communityId}
              </p>
            </div>
            <button
              onClick={handleDeleteGuide}
              className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600"
            >
              Delete Guide
            </button>
          </div>
          <div className="prose dark:prose-invert max-w-none">
            <ReactMarkdown>{guide.descriptionMarkdown}</ReactMarkdown>
          </div>
        </div>

        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Rules ({guide.rules.length})</h2>
            <button
              onClick={() => setShowAddRule(!showAddRule)}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              {showAddRule ? 'Cancel' : 'Add Rule'}
            </button>
          </div>

          {showAddRule && (
            <form
              onSubmit={handleAddRule}
              className="mb-6 p-6 border rounded-lg bg-gray-50 dark:bg-gray-800"
            >
              <h3 className="text-xl font-semibold mb-4">Add New Rule</h3>
              <div className="space-y-4">
                <div>
                  <label className="block mb-2 font-medium">Rule Type</label>
                  <select
                    value={newRule.ruleType}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        ruleType: e.target.value as any,
                      })
                    }
                    className="w-full p-2 border rounded dark:bg-gray-700"
                  >
                    <option value="avoid_phrase">Avoid Phrase</option>
                    <option value="preferred_phrase">Preferred Phrase</option>
                    <option value="tone_principle">Tone Principle</option>
                    <option value="formatting">Formatting</option>
                  </select>
                </div>
                <div>
                  <label className="block mb-2 font-medium">
                    Pattern JSON
                  </label>
                  <textarea
                    value={newRule.patternJson}
                    onChange={(e) =>
                      setNewRule({ ...newRule, patternJson: e.target.value })
                    }
                    className="w-full p-2 border rounded dark:bg-gray-700 font-mono text-sm h-32"
                    placeholder='{"phrases": ["example"], "reason": "Why to avoid"}'
                    required
                  />
                </div>
                <div>
                  <label className="block mb-2 font-medium">
                    Good Example (Markdown)
                  </label>
                  <textarea
                    value={newRule.exampleGoodMarkdown}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        exampleGoodMarkdown: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded dark:bg-gray-700 h-20"
                  />
                </div>
                <div>
                  <label className="block mb-2 font-medium">
                    Bad Example (Markdown)
                  </label>
                  <textarea
                    value={newRule.exampleBadMarkdown}
                    onChange={(e) =>
                      setNewRule({
                        ...newRule,
                        exampleBadMarkdown: e.target.value,
                      })
                    }
                    className="w-full p-2 border rounded dark:bg-gray-700 h-20"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
                >
                  Add Rule
                </button>
              </div>
            </form>
          )}

          <div className="space-y-4">
            {guide.rules.length === 0 ? (
              <p className="text-gray-600 dark:text-gray-400">
                No rules yet. Add one to get started!
              </p>
            ) : (
              guide.rules.map((rule) => (
                <div
                  key={rule.id}
                  className="p-6 border rounded-lg bg-white dark:bg-gray-900"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200 rounded-full text-sm">
                        {rule.ruleType}
                      </span>
                    </div>
                    <button
                      onClick={() => handleDeleteRule(rule.id)}
                      className="text-red-500 hover:text-red-600"
                    >
                      Delete
                    </button>
                  </div>
                  <div className="mb-4">
                    <h4 className="font-semibold mb-2">Pattern:</h4>
                    <pre className="bg-gray-100 dark:bg-gray-800 p-3 rounded overflow-x-auto text-sm">
                      {JSON.stringify(JSON.parse(rule.patternJson), null, 2)}
                    </pre>
                  </div>
                  {rule.exampleBadMarkdown && (
                    <div className="mb-2">
                      <h4 className="font-semibold mb-1 text-red-600">Bad Example:</h4>
                      <div className="prose dark:prose-invert max-w-none">
                        <ReactMarkdown>{rule.exampleBadMarkdown}</ReactMarkdown>
                      </div>
                    </div>
                  )}
                  {rule.exampleGoodMarkdown && (
                    <div>
                      <h4 className="font-semibold mb-1 text-green-600">Good Example:</h4>
                      <div className="prose dark:prose-invert max-w-none">
                        <ReactMarkdown>{rule.exampleGoodMarkdown}</ReactMarkdown>
                      </div>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
