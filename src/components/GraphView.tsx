import { useEffect, useRef } from 'react'
import { DwscResult } from '../dwsc'
import { renderFeasibleGraph } from './utils/d3Helpers'

interface GraphViewProps {
  result: DwscResult
}

export default function GraphView({ result }: GraphViewProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!svgRef.current || !containerRef.current) return

    // Clear previous visualization
    const svg = svgRef.current
    while (svg.firstChild) {
      svg.removeChild(svg.firstChild)
    }

    // Render the graph
    renderFeasibleGraph(
      svg,
      result.feasibleGraph,
      result.components,
      containerRef.current
    )
  }, [result])

  return (
    <div ref={containerRef} className="graph-container" style={{ height: '600px' }}>
      <svg
        ref={svgRef}
        width="100%"
        height="100%"
        style={{ cursor: 'move' }}
      />
    </div>
  )
}
