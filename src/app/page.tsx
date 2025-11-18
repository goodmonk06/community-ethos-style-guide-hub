import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen p-8">
      <div className="max-w-6xl mx-auto">
        <h1 className="text-4xl font-bold mb-4">
          Community Ethos Style Guide Hub
        </h1>
        <p className="text-lg mb-8 text-gray-600 dark:text-gray-400">
          Centralized management for community tone, language, and style guidelines
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Link
            href="/guides"
            className="p-6 border rounded-lg hover:border-blue-500 transition-colors"
          >
            <h2 className="text-2xl font-semibold mb-2">Style Guides</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Manage your community style guides and rules
            </p>
          </Link>

          <Link
            href="/check"
            className="p-6 border rounded-lg hover:border-blue-500 transition-colors"
          >
            <h2 className="text-2xl font-semibold mb-2">Text Checker</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Check text against your style guide rules
            </p>
          </Link>
        </div>

        <div className="mt-12 p-6 bg-gray-100 dark:bg-gray-800 rounded-lg">
          <h3 className="text-xl font-semibold mb-2">API Integration</h3>
          <p className="mb-4 text-gray-600 dark:text-gray-400">
            Use our API to integrate style checking into your content tools:
          </p>
          <pre className="bg-gray-900 text-gray-100 p-4 rounded overflow-x-auto">
{`POST /api/style/check
{
  "text": "Your content here"
}`}
          </pre>
        </div>
      </div>
    </main>
  )
}
