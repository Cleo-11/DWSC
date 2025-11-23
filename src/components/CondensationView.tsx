import { useEffect, useRef } from 'react'
import { CondensationGraph } from '../dwsc'
import { renderCondensationDAG } from './utils/d3Helpers'

interface CondensationViewProps {
  condensation: CondensationGraph
}

export default function CondensationView({ condensation }: CondensationViewProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return

    // Clear previous visualization
    const svg = svgRef.current
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild)
    }

    // Render the condensation DAG
    renderCondensationDAG(svg, condensation, containerRef.current)
  }, [condensation])

  return (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg transition-colors">
      <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
        <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Condensation DAG</h2>
        <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
          Directed acyclic graph showing relationships between SCCs
        </p>
      </div>
      <div className="p-6">
        <div
          ref={containerRef}
          className="graph-container"
          style={{ height: '500px' }}
        >
          <svg
            ref={svgRef}
            width="100%"
            height="100%"
            style={{ cursor: 'move' }}
          />
        </div>
      </div>
    </div>
  )
}
