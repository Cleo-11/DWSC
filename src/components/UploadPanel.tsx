import { useCallback, useRef } from 'react'
import { GraphT } from '../dwsc'

interface UploadPanelProps {
  onDataUpload: (data: GraphT) => void
}

export default function UploadPanel({ onDataUpload }: UploadPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileUpload = useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0]
      if (!file) return

      try {
        const text = await file.text()
        const data = JSON.parse(text) as GraphT
        
        // Validate data structure
        if (!data.nodes || !Array.isArray(data.nodes)) {
          throw new Error('Invalid data: missing or invalid nodes array')
        }
        if (!data.edges || !Array.isArray(data.edges)) {
          throw new Error('Invalid data: missing or invalid edges array')
        }

        onDataUpload(data)
      } catch (error) {
        console.error('Error loading file:', error)
        alert(`Error loading file: ${error instanceof Error ? error.message : 'Unknown error'}`)
      }
    },
    [onDataUpload]
  )

  const handleLoadExample = useCallback(async () => {
    try {
      const response = await fetch('/india60_dwsc.json')
      if (!response.ok) {
        throw new Error('Failed to load example data')
      }
      const data = await response.json() as GraphT
      onDataUpload(data)
    } catch (error) {
      console.error('Error loading example:', error)
      alert('Error loading example data. Make sure india60_dwsc.json is in the public folder.')
    }
  }, [onDataUpload])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-colors">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Load Dataset</h2>
      
      <div className="space-y-4">
        {/* Upload File */}
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
            Upload JSON Dataset
          </label>
          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              onChange={handleFileUpload}
              className="block w-full text-sm text-gray-500
                file:mr-4 file:py-2 file:px-4
                file:rounded-md file:border-0
                file:text-sm file:font-semibold
                file:bg-blue-50 file:text-blue-700
                hover:file:bg-blue-100
                cursor-pointer"
            />
          </div>
          <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
            Upload a JSON file with the same schema as india60_dwsc.json
          </p>
        </div>

        {/* Divider */}
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-300 dark:border-gray-600"></div>
          </div>
          <div className="relative flex justify-center text-sm">
            <span className="px-2 bg-white dark:bg-gray-800 text-gray-500 dark:text-gray-400">or</span>
          </div>
        </div>

        {/* Load Example */}
        <div>
          <button
            onClick={handleLoadExample}
            className="w-full py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
          >
            Load Example Dataset (India 60 Airports)
          </button>
        </div>

        {/* Format Example */}
        <details className="mt-4">
          <summary className="text-sm font-medium text-gray-700 dark:text-gray-300 cursor-pointer hover:text-blue-600 dark:hover:text-blue-400">
            Expected JSON Format
          </summary>
          <pre className="mt-2 text-xs bg-gray-50 dark:bg-gray-900 p-3 rounded border border-gray-200 dark:border-gray-700 overflow-x-auto text-gray-800 dark:text-gray-200">
{`{
  "nodes": [
    { "id": "DEL", "label": "Delhi" },
    { "id": "BOM", "label": "Mumbai" }
  ],
  "edges": [
    {
      "source": "DEL",
      "target": "BOM",
      "distance": 1150,
      "demand": 0.85,
      "revenue": 12000,
      "cost": 8000,
      "cancelRate": 0.05,
      "co2": 250
    }
  ]
}`}
          </pre>
        </details>
      </div>
    </div>
  )
}
