import { useState, useCallback, useEffect } from 'react'
import { GraphT, PolicyParams, runDWSC, DwscResult, SccComponent } from './dwsc'
import UploadPanel from './components/UploadPanel'
import PolicyControls from './components/PolicyControls'
import GraphView from './components/GraphView'
import SccTable from './components/SccTable'
import CondensationView from './components/CondensationView'
import ScoreRanking from './components/ScoreRanking'

function App() {
  const [graphData, setGraphData] = useState<GraphT | null>(null)
  const [policy, setPolicy] = useState<PolicyParams>({
    maxDistance: 3000,
    minDemand: 0.1,
    topKPerAirport: 10,
  })
  const [dwscResult, setDwscResult] = useState<DwscResult | null>(null)
  const [loading, setLoading] = useState(false)
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('darkMode')
    return saved ? JSON.parse(saved) : false
  })

  useEffect(() => {
    localStorage.setItem('darkMode', JSON.stringify(darkMode))
    if (darkMode) {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [darkMode])

  const handleDataUpload = useCallback((data: GraphT) => {
    setGraphData(data)
    setDwscResult(null)
  }, [])

  const handleRunDWSC = useCallback(() => {
    if (!graphData) return
    
    setLoading(true)
    // Run in next tick to allow UI to update
    setTimeout(() => {
      try {
        const result = runDWSC(graphData, policy)
        setDwscResult(result)
      } catch (error) {
        console.error('Error running DWSC:', error)
        alert('Error running DWSC algorithm. Check console for details.')
      } finally {
        setLoading(false)
      }
    }, 100)
  }, [graphData, policy])

  return (
    <div className={`min-h-screen transition-colors duration-300 ${darkMode ? 'dark bg-gray-900' : 'bg-gray-50'}`}>
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-blue-800 dark:to-indigo-900 text-white shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">DWSC Graph Visualizer</h1>
              <p className="mt-2 text-blue-100 dark:text-blue-200">
                Dynamic Weighted Strong Connectivity Analysis & Visualization
              </p>
            </div>
            
            {/* Dark Mode Toggle Switch */}
            <div className="flex items-center gap-3">
              <span className="text-sm font-medium text-blue-100 dark:text-blue-200">Light</span>
              <button
                onClick={() => setDarkMode(!darkMode)}
                className="relative inline-flex h-8 w-14 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-blue-300 focus:ring-offset-2"
                style={{ backgroundColor: darkMode ? '#3b82f6' : '#cbd5e1' }}
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                <span
                  className={`inline-block h-6 w-6 transform rounded-full bg-white transition-transform shadow-lg ${
                    darkMode ? 'translate-x-7' : 'translate-x-1'
                  }`}
                />
              </button>
              <span className="text-sm font-medium text-blue-100 dark:text-blue-200">Dark</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload and Controls Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          <div className="lg:col-span-2">
            <UploadPanel onDataUpload={handleDataUpload} />
          </div>
          <div>
            <PolicyControls
              policy={policy}
              onPolicyChange={setPolicy}
              onRunDWSC={handleRunDWSC}
              disabled={!graphData || loading}
              loading={loading}
            />
          </div>
        </div>

        {/* Results Section */}
        {graphData && !dwscResult && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 text-center transition-colors">
            <div className="text-gray-500 dark:text-gray-400">
              <svg
                className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500 mb-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                Ready to analyze
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                Loaded {graphData.nodes.length} nodes and {graphData.edges.length} edges.
                Adjust policy parameters and click "Run DWSC Algorithm" to begin.
              </p>
            </div>
          </div>
        )}

        {dwscResult && (
          <div className="space-y-6">
            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-colors">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Feasible Edges</div>
                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {dwscResult.feasibleGraph.edges.length}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-colors">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total SCCs</div>
                <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                  {dwscResult.components.length}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-colors">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Largest SCC</div>
                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">
                  {Math.max(...dwscResult.components.map((c: SccComponent) => c.nodes.length), 0)}
                </div>
              </div>
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 transition-colors">
                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">DAG Edges</div>
                <div className="text-3xl font-bold text-pink-600 dark:text-pink-400">
                  {dwscResult.condensation.sccEdges.length}
                </div>
              </div>
            </div>

            {/* Feasible Graph Visualization */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg transition-colors">
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">
                  Feasible Graph (Force-Directed)
                </h2>
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  Interactive visualization of the feasible subgraph with SCC coloring
                </p>
              </div>
              <div className="p-6">
                <GraphView result={dwscResult} />
              </div>
            </div>

            {/* Score Ranking */}
            <ScoreRanking components={dwscResult.components} />

            {/* SCC Metrics Table */}
            <SccTable components={dwscResult.components} />

            {/* Condensation DAG */}
            <CondensationView condensation={dwscResult.condensation} />
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-12 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-gray-500 dark:text-gray-400 text-sm">
            DWSC Graph Visualizer • Built with React + TypeScript + D3.js + Vite
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
