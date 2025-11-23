import { SccComponent } from '../dwsc'

interface ScoreRankingProps {
  components: SccComponent[]
}

export default function ScoreRanking({ components }: ScoreRankingProps) {
  // Sort by score descending
  const sortedComponents = [...components].sort((a, b) => b.metrics.score - a.metrics.score)
  const maxScore = sortedComponents[0]?.metrics.score || 1

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg transition-colors">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">SCC Score Ranking</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
          Components ranked by DWSC score (higher is better)
        </p>
      </div>
      <div className="p-6">
        <div className="space-y-3">
          {sortedComponents.map((component, index) => {
            const percentage = (component.metrics.score / maxScore) * 100
            const isTop = index === 0

            return (
              <div key={component.id} className="flex items-center gap-3">
                <div className="flex-shrink-0 w-16 text-sm text-gray-600 dark:text-gray-400 font-medium">
                  #{index + 1}
                </div>
                <div className="flex-shrink-0 w-20 text-sm text-gray-700 dark:text-gray-300 font-semibold">
                  SCC {component.id}
                </div>
                <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-8 relative overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 flex items-center justify-end pr-3 ${
                      isTop
                        ? 'bg-gradient-to-r from-yellow-400 to-amber-500'
                        : 'bg-gradient-to-r from-blue-400 to-blue-600'
                    }`}
                    style={{ width: `${percentage}%` }}
                  >
                    <span className="text-xs font-semibold text-white">
                      {component.metrics.score.toFixed(3)}
                    </span>
                  </div>
                </div>
                <div className="flex-shrink-0 w-16 text-sm text-gray-500 dark:text-gray-400">
                  {component.metrics.sizeV} nodes
                </div>
                {isTop && (
                  <div className="flex-shrink-0">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                      ⭐ Best
                    </span>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
