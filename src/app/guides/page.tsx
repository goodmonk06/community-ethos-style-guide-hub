'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface StyleGuide {
  id: string
  title: string
  communityId: string
  descriptionMarkdown: string
  createdAt: string
  rules: { id: string; ruleType: string }[]
}

export default function GuidesPage() {
  const [guides, setGuides] = useState<StyleGuide[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateForm, setShowCreateForm] = useState(false)
  const [newGuide, setNewGuide] = useState({
    communityId: '',
    title: '',
    descriptionMarkdown: '',
  })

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
    } finally {
      setLoading(false)
    }
  }

  const handleCreateGuide = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      const response = await fetch('/api/guides', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newGuide),
      })
      if (response.ok) {
        setShowCreateForm(false)
        setNewGuide({ communityId: '', title: '', descriptionMarkdown: '' })
        fetchGuides()
      }
    } catch (error) {
      console.error('Failed to create guide:', error)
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

  return (
    <div className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold mb-2">Style Guides</h1>
            <Link href="/" className="text-blue-500 hover:underline">
              ← Back to home
            </Link>
          </div>
          <button
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
          >
            {showCreateForm ? 'Cancel' : 'Create New Guide'}
          </button>
        </div>

        {showCreateForm && (
          <form
            onSubmit={handleCreateGuide}
            className="mb-8 p-6 border rounded-lg bg-gray-50 dark:bg-gray-800"
          >
            <h2 className="text-2xl font-semibold mb-4">Create New Style Guide</h2>
            <div className="space-y-4">
              <div>
                <label className="block mb-2 font-medium">Community ID</label>
                <input
                  type="text"
                  value={newGuide.communityId}
                  onChange={(e) =>
                    setNewGuide({ ...newGuide, communityId: e.target.value })
                  }
                  className="w-full p-2 border rounded dark:bg-gray-700"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 font-medium">Title</label>
                <input
                  type="text"
                  value={newGuide.title}
                  onChange={(e) =>
                    setNewGuide({ ...newGuide, title: e.target.value })
                  }
                  className="w-full p-2 border rounded dark:bg-gray-700"
                  required
                />
              </div>
              <div>
                <label className="block mb-2 font-medium">
                  Description (Markdown)
                </label>
                <textarea
                  value={newGuide.descriptionMarkdown}
                  onChange={(e) =>
                    setNewGuide({
                      ...newGuide,
                      descriptionMarkdown: e.target.value,
                    })
                  }
                  className="w-full p-2 border rounded dark:bg-gray-700 h-32"
                  required
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600"
              >
                Create Guide
              </button>
            </div>
          </form>
        )}

        <div className="grid gap-6">
          {guides.length === 0 ? (
            <p className="text-gray-600 dark:text-gray-400">
              No style guides yet. Create one to get started!
            </p>
          ) : (
            guides.map((guide) => (
              <Link
                key={guide.id}
                href={`/guides/${guide.id}`}
                className="block p-6 border rounded-lg hover:border-blue-500 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-semibold mb-2">{guide.title}</h2>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                      Community: {guide.communityId}
                    </p>
                    <p className="text-gray-600 dark:text-gray-400">
                      {guide.rules.length} rules
                    </p>
                  </div>
                  <div className="text-sm text-gray-500">
                    {new Date(guide.createdAt).toLocaleDateString()}
                  </div>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
