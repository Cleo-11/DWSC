import * as d3 from 'd3'
import { GraphT, SccComponent, CondensationGraph } from '../../dwsc'

// Color palette for SCCs
const SCC_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981',
  '#06b6d4', '#6366f1', '#f43f5e', '#14b8a6', '#a855f7',
  '#84cc16', '#f97316', '#0ea5e9', '#d946ef', '#22c55e',
]

interface GraphNode extends d3.SimulationNodeDatum {
  id: string
  label?: string
  sccId: number
}

interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  source: string | GraphNode
  target: string | GraphNode
  utility?: number
}

export function renderFeasibleGraph(
  svg: SVGSVGElement,
  graph: GraphT,
  components: SccComponent[],
  container: HTMLElement
) {
  const width = container.clientWidth
  const height = container.clientHeight

  // Create node to SCC mapping
  const nodeToScc = new Map<string, number>()
  components.forEach((comp) => {
    comp.nodes.forEach((node) => {
      nodeToScc.set(node.id, comp.id)
    })
  })

  // Prepare nodes
  const nodes: GraphNode[] = graph.nodes.map((n) => ({
    id: n.id,
    label: n.label,
    sccId: nodeToScc.get(n.id) ?? -1,
  }))

  // Prepare links
  const links: GraphLink[] = graph.edges.map((e) => ({
    source: e.source,
    target: e.target,
    utility: e.utility,
  }))

  const d3Svg = d3.select(svg)

  // Create container for zoom
  const g = d3Svg.append('g')

  // Add zoom behavior
  const zoom = d3.zoom<SVGSVGElement, unknown>()
    .scaleExtent([0.1, 4])
    .on('zoom', (event) => {
      g.attr('transform', event.transform)
    })

  d3Svg.call(zoom)

  // Create force simulation
  const simulation = d3
    .forceSimulation<GraphNode>(nodes)
    .force(
      'link',
      d3.forceLink<GraphNode, GraphLink>(links)
        .id((d) => d.id)
        .distance(100)
    )
    .force('charge', d3.forceManyBody().strength(-300))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(25))

  // Create links
  const link = g
    .append('g')
    .selectAll('line')
    .data(links)
    .join('line')
    .attr('class', 'link')
    .attr('stroke-width', 1.5)
    .attr('marker-end', 'url(#arrowhead)')

  // Create arrowhead marker
  d3Svg
    .append('defs')
    .append('marker')
    .attr('id', 'arrowhead')
    .attr('viewBox', '-0 -5 10 10')
    .attr('refX', 20)
    .attr('refY', 0)
    .attr('orient', 'auto')
    .attr('markerWidth', 6)
    .attr('markerHeight', 6)
    .append('svg:path')
    .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
    .attr('fill', '#94a3b8')

  // Create tooltip
  const tooltip = d3
    .select(container)
    .append('div')
    .attr('class', 'tooltip')
    .style('opacity', 0)

  // Create nodes
  const node = g
    .append('g')
    .selectAll('g')
    .data(nodes)
    .join('g')
    .attr('class', 'node')
    .call(
      d3.drag<SVGGElement, GraphNode>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart()
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (event, d) => {
          d.fx = event.x
          d.fy = event.y
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0)
          d.fx = null
          d.fy = null
        })
    )

  // Add circles to nodes
  node
    .append('circle')
    .attr('r', 10)
    .attr('fill', (d) => {
      if (d.sccId === -1) return '#cbd5e1'
      return SCC_COLORS[d.sccId % SCC_COLORS.length]
    })
    .attr('stroke', '#fff')
    .attr('stroke-width', 2)
    .on('mouseover', (event, d) => {
      const sccInfo = d.sccId >= 0 ? ` (SCC ${d.sccId})` : ''
      tooltip.transition().duration(200).style('opacity', 0.9)
      tooltip
        .html(
          `<strong>${d.id}</strong>${sccInfo}<br/>${d.label || ''}`
        )
        .style('left', event.pageX + 10 + 'px')
        .style('top', event.pageY - 28 + 'px')
    })
    .on('mouseout', () => {
      tooltip.transition().duration(500).style('opacity', 0)
    })

  // Add labels to nodes
  node
    .append('text')
    .text((d) => d.id)
    .attr('x', 0)
    .attr('y', 4)
    .attr('text-anchor', 'middle')
    .style('font-size', '10px')
    .style('font-weight', 'bold')
    .style('fill', '#fff')
    .style('pointer-events', 'none')

  // Update positions on simulation tick
  simulation.on('tick', () => {
    link
      .attr('x1', (d) => (d.source as GraphNode).x ?? 0)
      .attr('y1', (d) => (d.source as GraphNode).y ?? 0)
      .attr('x2', (d) => (d.target as GraphNode).x ?? 0)
      .attr('y2', (d) => (d.target as GraphNode).y ?? 0)

    node.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
  })
}

interface DagNode extends d3.SimulationNodeDatum {
  id: number
  label: string
  size: number
  score: number
}

interface DagLink extends d3.SimulationLinkDatum<DagNode> {
  source: number | DagNode
  target: number | DagNode
}

export function renderCondensationDAG(
  svg: SVGSVGElement,
  condensation: CondensationGraph,
  container: HTMLElement
) {
  const width = container.clientWidth
  const height = container.clientHeight

  // Prepare nodes
  const nodes: DagNode[] = condensation.sccNodes.map((scc) => ({
    id: scc.id,
    label: `SCC ${scc.id}`,
    size: scc.nodes.length,
    score: scc.metrics.score,
  }))

  // Prepare links
  const links: DagLink[] = condensation.sccEdges.map((e) => ({
    source: e.sourceScc,
    target: e.targetScc,
  }))

  const d3Svg = d3.select(svg)

  // Create container for zoom
  const g = d3Svg.append('g')

  // Add zoom behavior
  const zoom = d3.zoom<SVGSVGElement, unknown>()
    .scaleExtent([0.1, 4])
    .on('zoom', (event) => {
      g.attr('transform', event.transform)
    })

  d3Svg.call(zoom)

  // Create force simulation
  const simulation = d3
    .forceSimulation<DagNode>(nodes)
    .force(
      'link',
      d3.forceLink<DagNode, DagLink>(links)
        .id((d) => d.id)
        .distance(150)
    )
    .force('charge', d3.forceManyBody().strength(-500))
    .force('center', d3.forceCenter(width / 2, height / 2))
    .force('collision', d3.forceCollide().radius(40))

  // Create arrowhead marker
  d3Svg
    .append('defs')
    .append('marker')
    .attr('id', 'dag-arrowhead')
    .attr('viewBox', '-0 -5 10 10')
    .attr('refX', 35)
    .attr('refY', 0)
    .attr('orient', 'auto')
    .attr('markerWidth', 8)
    .attr('markerHeight', 8)
    .append('svg:path')
    .attr('d', 'M 0,-5 L 10 ,0 L 0,5')
    .attr('fill', '#64748b')

  // Create links
  const link = g
    .append('g')
    .selectAll('line')
    .data(links)
    .join('line')
    .attr('stroke', '#64748b')
    .attr('stroke-width', 2)
    .attr('marker-end', 'url(#dag-arrowhead)')
    .attr('opacity', 0.6)

  // Create tooltip
  const tooltip = d3
    .select(container)
    .append('div')
    .attr('class', 'tooltip')
    .style('opacity', 0)

  // Create nodes
  const node = g
    .append('g')
    .selectAll('g')
    .data(nodes)
    .join('g')
    .attr('class', 'node')
    .call(
      d3.drag<SVGGElement, DagNode>()
        .on('start', (event, d) => {
          if (!event.active) simulation.alphaTarget(0.3).restart()
          d.fx = d.x
          d.fy = d.y
        })
        .on('drag', (event, d) => {
          d.fx = event.x
          d.fy = event.y
        })
        .on('end', (event, d) => {
          if (!event.active) simulation.alphaTarget(0)
          d.fx = null
          d.fy = null
        })
    )

  // Add circles to nodes
  node
    .append('circle')
    .attr('r', (d) => Math.max(15, Math.min(30, Math.sqrt(d.size) * 5)))
    .attr('fill', (d) => SCC_COLORS[d.id % SCC_COLORS.length])
    .attr('stroke', '#fff')
    .attr('stroke-width', 3)
    .on('mouseover', (event, d) => {
      tooltip.transition().duration(200).style('opacity', 0.9)
      tooltip
        .html(
          `<strong>${d.label}</strong><br/>Nodes: ${d.size}<br/>Score: ${d.score.toFixed(3)}`
        )
        .style('left', event.pageX + 10 + 'px')
        .style('top', event.pageY - 28 + 'px')
    })
    .on('mouseout', () => {
      tooltip.transition().duration(500).style('opacity', 0)
    })

  // Add labels to nodes
  node
    .append('text')
    .text((d) => d.id.toString())
    .attr('x', 0)
    .attr('y', 5)
    .attr('text-anchor', 'middle')
    .style('font-size', '14px')
    .style('font-weight', 'bold')
    .style('fill', '#fff')
    .style('pointer-events', 'none')

  // Update positions on simulation tick
  simulation.on('tick', () => {
    link
      .attr('x1', (d) => (d.source as DagNode).x ?? 0)
      .attr('y1', (d) => (d.source as DagNode).y ?? 0)
      .attr('x2', (d) => (d.target as DagNode).x ?? 0)
      .attr('y2', (d) => (d.target as DagNode).y ?? 0)

    node.attr('transform', (d) => `translate(${d.x ?? 0},${d.y ?? 0})`)
  })
}
