'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { TextCheckResponse, StyleSuggestion } from '@/lib/types'

interface StyleGuide {
  id: string
  title: string
}

export default function CheckPage() {
  const [text, setText] = useState('')
  const [selectedGuideId, setSelectedGuideId] = useState<string>('')
  const [guides, setGuides] = useState<StyleGuide[]>([])
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<TextCheckResponse | null>(null)

  useEffect(() => {
    fetchGuides()
  }, [])

  const fetchGuides = async () => {
    try {
      const response = await fetch('/api/guides')
      const data = await response.json()
      setGuides(data)
    } catch (error) {
      console.error('Failed to fetch guides:', error)
    }
  }

  const handleCheck = async () => {
    if (!text.trim()) return

    setChecking(true)
    try {
      const response = await fetch('/api/style/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          guideId: selectedGuideId || undefined,
        }),
      })
      const data = await response.json()
      setResult(data)
    } catch (error) {
      console.error('Failed to check text:', error)
    } finally {
      setChecking(false)
    }
  }

  const getHighlightedText = () => {
    if (!result || result.suggestions.length === 0) return text

    const segments: { text: string; isHighlighted: boolean; suggestion?: StyleSuggestion }[] = []
    let lastIndex = 0

    // Sort suggestions by start index
    const sorted = [...result.suggestions].sort((a, b) => a.startIndex - b.startIndex)

    for (const suggestion of sorted) {
      // Add text before the suggestion
      if (suggestion.startIndex > lastIndex) {
        segments.push({
          text: text.slice(lastIndex, suggestion.startIndex),
          isHighlighted: false,
        })
      }

      // Add the highlighted suggestion
      segments.push({
        text: text.slice(suggestion.startIndex, suggestion.endIndex),
        isHighlighted: true,
        suggestion,
      })

      lastIndex = suggestion.endIndex
    }

    // Add remaining text
    if (lastIndex < text.length) {
      segments.push({
        text: text.slice(lastIndex),
        isHighlighted: false,
      })
    }

    return segments
  }

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4">Text Style Checker</h1>
          <Link href="/" className="text-blue-500 hover:underline">
            ← Back to home
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <div className="mb-4">
              <label className="block mb-2 font-medium">
                Select Style Guide (optional)
              </label>
              <select
                value={selectedGuideId}
                onChange={(e) => setSelectedGuideId(e.target.value)}
                className="w-full p-2 border rounded dark:bg-gray-800"
              >
                <option value="">All Guides</option>
                {guides.map((guide) => (
                  <option key={guide.id} value={guide.id}>
                    {guide.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label className="block mb-2 font-medium">Enter text to check</label>
              <textarea
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="w-full p-4 border rounded dark:bg-gray-800 h-64 font-mono"
                placeholder="Type or paste your text here..."
              />
            </div>

            <button
              onClick={handleCheck}
              disabled={checking || !text.trim()}
              className="w-full px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-400"
            >
              {checking ? 'Checking...' : 'Check Text'}
            </button>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4">Results</h2>

            {result && (
              <>
                <div className="mb-4 p-4 bg-gray-100 dark:bg-gray-800 rounded">
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Checked at: {new Date(result.checkedAt).toLocaleString()}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    Guides used: {result.guidesUsed.length > 0 ? result.guidesUsed.join(', ') : 'None'}
                  </p>
                  <p className="font-semibold">
                    Found {result.suggestions.length} suggestion(s)
                  </p>
                </div>

                {result.suggestions.length > 0 && (
                  <>
                    <div className="mb-4 p-4 border rounded bg-white dark:bg-gray-900">
                      <h3 className="font-semibold mb-2">Highlighted Text:</h3>
                      <div className="font-mono text-sm whitespace-pre-wrap">
                        {getHighlightedText().map((segment, i) =>
                          segment.isHighlighted ? (
                            <span
                              key={i}
                              className="bg-yellow-200 dark:bg-yellow-800 cursor-help"
                              title={segment.suggestion?.message}
                            >
                              {segment.text}
                            </span>
                          ) : (
                            <span key={i}>{segment.text}</span>
                          )
                        )}
                      </div>
                    </div>

                    <div className="space-y-4">
                      <h3 className="font-semibold">Suggestions:</h3>
                      {result.suggestions.map((suggestion, i) => (
                        <div
                          key={i}
                          className="p-4 border rounded bg-white dark:bg-gray-900"
                        >
                          <div className="flex items-start justify-between mb-2">
                            <span className="px-3 py-1 bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 rounded-full text-sm">
                              {suggestion.ruleType}
                            </span>
                          </div>
                          <p className="font-semibold mb-2">{suggestion.message}</p>
                          <p className="text-sm mb-2">
                            <span className="font-mono bg-red-100 dark:bg-red-900 px-2 py-1 rounded">
                              "{suggestion.originalText}"
                            </span>
                          </p>
                          {suggestion.suggestedText && (
                            <p className="text-sm mb-2">
                              Suggested:{' '}
                              <span className="font-mono bg-green-100 dark:bg-green-900 px-2 py-1 rounded">
                                {suggestion.suggestedText}
                              </span>
                            </p>
                          )}
                          {suggestion.exampleBad && (
                            <div className="mt-2 text-sm">
                              <p className="font-semibold text-red-600">Bad:</p>
                              <p className="italic">{suggestion.exampleBad}</p>
                            </div>
                          )}
                          {suggestion.exampleGood && (
                            <div className="mt-2 text-sm">
                              <p className="font-semibold text-green-600">Good:</p>
                              <p className="italic">{suggestion.exampleGood}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )}

                {result.suggestions.length === 0 && (
                  <div className="p-4 border rounded bg-green-50 dark:bg-green-900">
                    <p className="text-green-800 dark:text-green-200">
                      ✓ No style issues found! Your text looks good.
                    </p>
                  </div>
                )}
              </>
            )}

            {!result && (
              <p className="text-gray-600 dark:text-gray-400">
                Enter text and click "Check Text" to see suggestions.
              </p>
            )}
          </div>
        </div>

        <div className="mt-12 p-6 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <h3 className="text-xl font-semibold mb-2">API Usage</h3>
          <p className="mb-4 text-gray-600 dark:text-gray-400">
            You can integrate this checker into your own tools:
          </p>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto text-sm">
{`POST /api/style/check
Content-Type: application/json

{
  "text": "Your content here",
  "guideId": "optional-guide-id"
}

Response:
{
  "suggestions": [
    {
      "ruleId": "...",
      "ruleType": "avoid_phrase",
      "message": "...",
      "startIndex": 0,
      "endIndex": 10,
      "originalText": "...",
      "suggestedText": "...",
      "exampleGood": "...",
      "exampleBad": "..."
    }
  ],
  "checkedAt": "2024-01-01T00:00:00.000Z",
  "guidesUsed": ["Guide Name (id)"]
}`}
          </pre>
        </div>
      </div>
    </div>
  )
}
