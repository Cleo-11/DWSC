import { PolicyParams } from '../dwsc'

interface PolicyControlsProps {
  policy: PolicyParams
  onPolicyChange: (policy: PolicyParams) => void
  onRunDWSC: () => void
  disabled: boolean
  loading: boolean
}

export default function PolicyControls({
  policy,
  onPolicyChange,
  onRunDWSC,
  disabled,
  loading,
}: PolicyControlsProps) {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-colors">
      <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100 mb-4">Policy Parameters</h2>
      
      <div className="space-y-4">
        {/* Max Distance */}
        <div>
          <label htmlFor="maxDistance" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Max Distance (km)
          </label>
          <input
            id="maxDistance"
            type="number"
            value={policy.maxDistance}
            onChange={(e) =>
              onPolicyChange({ ...policy, maxDistance: Number(e.target.value) })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            min="0"
            step="100"
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Discard edges longer than this distance
          </p>
        </div>

        {/* Min Demand */}
        <div>
          <label htmlFor="minDemand" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Min Demand
          </label>
          <input
            id="minDemand"
            type="number"
            value={policy.minDemand}
            onChange={(e) =>
              onPolicyChange({ ...policy, minDemand: Number(e.target.value) })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            min="0"
            max="1"
            step="0.01"
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Discard edges with demand below this (0-1)
          </p>
        </div>

        {/* Top K Per Airport */}
        <div>
          <label htmlFor="topK" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Top K Per Airport
          </label>
          <input
            id="topK"
            type="number"
            value={policy.topKPerAirport}
            onChange={(e) =>
              onPolicyChange({ ...policy, topKPerAirport: Number(e.target.value) })
            }
            className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
            min="0"
            step="1"
          />
          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
            Keep only top-K outgoing edges by utility (0 = keep all)
          </p>
        </div>

        {/* Run Button */}
        <button
          onClick={onRunDWSC}
          disabled={disabled || loading}
          className={`w-full py-3 px-4 rounded-md text-white font-semibold shadow-md transition-all ${
            disabled || loading
              ? 'bg-gray-400 cursor-not-allowed'
              : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 active:scale-95'
          }`}
        >
          {loading ? (
            <span className="flex items-center justify-center">
              <svg
                className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Running...
            </span>
          ) : (
            'Run DWSC Algorithm'
          )}
        </button>
      </div>
    </div>
  )
}
