// dwsc.ts
// Dynamic Weighted Strong Connectivity (DWSC) core implementation
// ---------------------------------------------------------------
// - Pure TypeScript (no React / no DOM)
// - Works with any graph of airports + flights
// - Computes:
//    1) Feasible subgraph using real-world-like policy & utility
//    2) SCCs with Kosaraju's algorithm
//    3) Metrics + resilience-like score per SCC
//    4) Condensation DAG between SCCs

/* ======================= Types ======================= */

export interface NodeT {
  id: string;          // airport code, e.g. "DEL"
  label?: string;      // human-readable name, e.g. "Delhi"
}

export interface EdgeT {
  source: string;      // from airport code
  target: string;      // to airport code

  // Real-world attributes (optional, but used if present)
  distance?: number;   // km
  demand?: number;     // 0..1
  revenue?: number;    // per flight
  cost?: number;       // per flight
  cancelRate?: number; // 0..1  (fraction of flights cancelled)
  co2?: number;        // emissions per flight (relative units)

  // Computed by DWSC:
  utility?: number;
}

export interface GraphT {
  nodes: NodeT[];
  edges: EdgeT[];
}

// Policy parameters for feasible graph construction
export interface PolicyParams {
  maxDistance: number; // discard edges longer than this
  minDemand: number;   // discard edges with demand below this
  topKPerAirport: number; // 0 = keep all, >0 = keep only top-K outgoing by utility
}

// Stats used for normalization
interface UtilityStats {
  distMin: number; distMax: number;
  demMin: number;  demMax: number;
  profitMin: number; profitMax: number;
  relMin: number;    relMax: number;
  co2Min: number;    co2Max: number;
}

// SCC metrics & scoring
export interface SccMetrics {
  sizeV: number;
  sizeE: number;
  density: number;
  cycles: number;
  avgDemand: number;
  avgDistance: number;
  avgProfit: number;
  avgReliability: number;
  avgCO2: number;
  score: number;        // overall DWSC score for this component
}

export interface SccComponent {
  id: number;
  nodes: NodeT[];
  edges: EdgeT[];
  metrics: SccMetrics;
}

export interface CondensationEdge {
  sourceScc: number;
  targetScc: number;
}

export interface CondensationGraph {
  sccNodes: SccComponent[];
  sccEdges: CondensationEdge[]; // DAG between SCCs
}

// Full DWSC output
export interface DwscResult {
  feasibleGraph: GraphT;
  components: SccComponent[];
  condensation: CondensationGraph;
}

/* =================== Helpers =================== */

const EPS = 1e-9;

function norm(x: number, min: number, max: number): number {
  const span = max - min;
  if (span < EPS) return 0.5;      // if all values same, put in middle
  return (x - min) / span;         // 0..1
}

/* =================== Utility calculation =================== */

/**
 * Compute real-world-like utility for an edge, combining:
 * - profit (revenue - cost)
 * - demand
 * - reliability (1 - cancelRate)
 * - CO2 (penalized)
 * - distance (penalized)
 *
 * All inputs are normalized to [0,1] using UtilityStats.
 */
function computeEdgeUtility(e: EdgeT, stats: UtilityStats): number {
  const distance = e.distance ?? stats.distMax;
  const demand   = e.demand   ?? stats.demMin;
  const profit   = (e.revenue ?? 0) - (e.cost ?? 0);
  const reliability = 1 - (e.cancelRate ?? 0);
  const co2      = e.co2 ?? stats.co2Max;

  const dN   = norm(distance,    stats.distMin,    stats.distMax);
  const qN   = norm(demand,      stats.demMin,     stats.demMax);
  const pN   = norm(profit,      stats.profitMin,  stats.profitMax);
  const rN   = norm(reliability, stats.relMin,     stats.relMax);
  const co2N = norm(co2,         stats.co2Min,     stats.co2Max);

  // Weights: you can tune this to tell a story
  const w = {
    profit: 0.35,   // profit importance
    demand: 0.25,   // demand importance
    reliab: 0.15,   // reliability importance
    green:  0.10,   // sustainability importance
    dist:   0.15,   // distance penalty importance
  };

  return (
    w.profit * pN +
    w.demand * qN +
    w.reliab * rN +
    w.green  * (1 - co2N) -   // lower CO2 is better
    w.dist   * dN             // higher distance is worse
  );
}

/* =============== Feasible graph (policy) =============== */

/**
 * Apply policy filters and compute utilities.
 * 1. Hard filter by distance & demand.
 * 2. Normalize all metrics.
 * 3. Compute utility per edge.
 * 4. Optionally keep only top-K outgoing edges per source.
 */
export function buildFeasibleGraph(
  raw: GraphT,
  policy: PolicyParams
): GraphT {
  // 1) basic filter
  let prelim = raw.edges.filter(e =>
    (e.distance ?? Infinity) <= policy.maxDistance &&
    (e.demand   ?? -Infinity) >= policy.minDemand
  );

  if (prelim.length === 0) {
    return { nodes: raw.nodes, edges: [] };
  }

  // 2) stats for normalization
  const distArr   = prelim.map(e => e.distance ?? 0);
  const demArr    = prelim.map(e => e.demand   ?? 0);
  const profitArr = prelim.map(e => (e.revenue ?? 0) - (e.cost ?? 0));
  const relArr    = prelim.map(e => 1 - (e.cancelRate ?? 0));
  const co2Arr    = prelim.map(e => e.co2 ?? 0);

  const stats: UtilityStats = {
    distMin: Math.min(...distArr), distMax: Math.max(...distArr),
    demMin:  Math.min(...demArr),  demMax:  Math.max(...demArr),
    profitMin: Math.min(...profitArr), profitMax: Math.max(...profitArr),
    relMin:    Math.min(...relArr),    relMax:    Math.max(...relArr),
    co2Min:    Math.min(...co2Arr),    co2Max:    Math.max(...co2Arr),
  };

  // 3) compute utility
  const withUtil: EdgeT[] = prelim.map(e => ({
    ...e,
    utility: computeEdgeUtility(e, stats),
  }));

  // 4) optional top-K per source
  if (policy.topKPerAirport > 0) {
    const bySource = new Map<string, EdgeT[]>();
    for (const e of withUtil) {
      if (!bySource.has(e.source)) bySource.set(e.source, []);
      bySource.get(e.source)!.push(e);
    }

    const trimmed: EdgeT[] = [];
    for (const [_, list] of bySource.entries()) {
      list.sort((a, b) => (b.utility ?? 0) - (a.utility ?? 0));
      trimmed.push(...list.slice(0, policy.topKPerAirport));
    }
    return { nodes: raw.nodes, edges: trimmed };
  }

  return { nodes: raw.nodes, edges: withUtil };
}

/* =================== Kosaraju SCC =================== */

interface KosarajuResult {
  comp: number[]; // component id per node index
  count: number;  // number of components
}

/**
 * Run Kosaraju's algorithm on a directed graph.
 * Returns component id per node index and number of components.
 */
function kosaraju(nodes: NodeT[], edges: EdgeT[]): KosarajuResult {
  const idToIdx = new Map<string, number>();
  nodes.forEach((n, i) => idToIdx.set(n.id, i));
  const n = nodes.length;
  const adj: number[][] = Array.from({ length: n }, () => []);
  const radj: number[][] = Array.from({ length: n }, () => []);

  for (const e of edges) {
    const u = idToIdx.get(e.source);
    const v = idToIdx.get(e.target);
    if (u == null || v == null) continue;
    adj[u].push(v);
    radj[v].push(u);
  }

  const vis = new Array<boolean>(n).fill(false);
  const order: number[] = [];

  const dfs1 = (u: number) => {
    vis[u] = true;
    for (const v of adj[u]) if (!vis[v]) dfs1(v);
    order.push(u);
  };

  for (let i = 0; i < n; i++) {
    if (!vis[i]) dfs1(i);
  }

  const comp = new Array<number>(n).fill(-1);
  let cid = 0;

  const dfs2 = (u: number) => {
    comp[u] = cid;
    for (const v of radj[u]) if (comp[v] === -1) dfs2(v);
  };

  for (let i = n - 1; i >= 0; i--) {
    const u = order[i];
    if (comp[u] === -1) {
      dfs2(u);
      cid++;
    }
  }

  return { comp, count: cid };
}

/* =================== SCC metrics & scoring =================== */

/**
 * Compute density, cycles, profit, reliability etc for each SCC
 * and aggregate into a single score per component.
 */
function computeSccComponents(
  nodes: NodeT[],
  edges: EdgeT[],
  kos: KosarajuResult
): SccComponent[] {
  const idToIdx = new Map<string, number>();
  nodes.forEach((n, i) => idToIdx.set(n.id, i));

  const comps: SccComponent[] = Array.from({ length: kos.count }, (_, cid) => ({
    id: cid,
    nodes: [],
    edges: [],
    metrics: {
      sizeV: 0,
      sizeE: 0,
      density: 0,
      cycles: 0,
      avgDemand: 0,
      avgDistance: 0,
      avgProfit: 0,
      avgReliability: 0,
      avgCO2: 0,
      score: 0,
    },
  }));

  // assign nodes
  nodes.forEach((n, idx) => {
    const c = kos.comp[idx];
    comps[c].nodes.push(n);
  });

  // assign edges + accumulate sums
  const sums = comps.map(() => ({
    distance: 0,
    demand: 0,
    profit: 0,
    reliability: 0,
    co2: 0,
  }));

  for (const e of edges) {
    const u = idToIdx.get(e.source);
    const v = idToIdx.get(e.target);
    if (u == null || v == null) continue;
    const cu = kos.comp[u];
    const cv = kos.comp[v];
    if (cu === cv) {
      const C = comps[cu];
      C.edges.push(e);
      C.metrics.sizeE++;

      const profit = (e.revenue ?? 0) - (e.cost ?? 0);
      const reliability = 1 - (e.cancelRate ?? 0);

      sums[cu].distance += e.distance ?? 0;
      sums[cu].demand   += e.demand   ?? 0;
      sums[cu].profit   += profit;
      sums[cu].reliability += reliability;
      sums[cu].co2      += e.co2 ?? 0;
    }
  }

  // compute per-component averages, density, cycles
  for (const C of comps) {
    const V = C.nodes.length;
    const E = C.metrics.sizeE;
    C.metrics.sizeV = V;

    if (E > 0) {
      const s = sums[C.id];
      C.metrics.avgDistance   = s.distance / E;
      C.metrics.avgDemand     = s.demand / E;
      C.metrics.avgProfit     = s.profit / E;
      C.metrics.avgReliability= s.reliability / E;
      C.metrics.avgCO2        = s.co2 / E;
    }

    C.metrics.density = V > 1 ? E / (V * (V - 1)) : 0;
    C.metrics.cycles  = Math.max(0, E - V + 1);
  }

  // normalize metrics & compute final score
  const getArr = (f: (m: SccMetrics) => number) => comps.map(c => f(c.metrics));

  const densArr = getArr(m => m.density);
  const cycArr  = getArr(m => m.cycles);
  const profArr = getArr(m => m.avgProfit);
  const relArr  = getArr(m => m.avgReliability);
  const co2Arr  = getArr(m => m.avgCO2);
  const sizeArr = getArr(m => m.sizeV);
  const distArr = getArr(m => m.avgDistance);

  for (const C of comps) {
    const m = C.metrics;
    const densityN = norm(m.density, densArr.length ? Math.min(...densArr) : 0, densArr.length ? Math.max(...densArr) : 1);
    const cyclesN  = norm(m.cycles,  cycArr.length ? Math.min(...cycArr) : 0,  cycArr.length ? Math.max(...cycArr) : 1);
    const profitN  = norm(m.avgProfit, profArr.length ? Math.min(...profArr) : 0, profArr.length ? Math.max(...profArr) : 1);
    const reliabN  = norm(m.avgReliability, relArr.length ? Math.min(...relArr) : 0, relArr.length ? Math.max(...relArr) : 1);
    const co2N     = norm(m.avgCO2, co2Arr.length ? Math.min(...co2Arr) : 0, co2Arr.length ? Math.max(...co2Arr) : 1);
    const sizeN    = norm(m.sizeV, sizeArr.length ? Math.min(...sizeArr) : 0, sizeArr.length ? Math.max(...sizeArr) : 1);
    const distN    = norm(m.avgDistance, distArr.length ? Math.min(...distArr) : 0, distArr.length ? Math.max(...distArr) : 1);

    // emphasize short distance with square term
    const distScore = (1 - distN) * (1 - distN);

    // final SCC score
    m.score =
      0.20 * densityN +
      0.20 * cyclesN +
      0.20 * profitN +
      0.15 * reliabN +
      0.10 * (1 - co2N) +
      0.10 * sizeN +
      0.05 * distScore;
  }

  return comps;
}

/* =================== Condensation DAG =================== */

/**
 * Build condensation graph: nodes = SCCs, edges = edges between SCCs.
 */
function buildCondensation(
  nodes: NodeT[],
  edges: EdgeT[],
  kos: KosarajuResult,
  comps: SccComponent[]
): CondensationGraph {
  const idToIdx = new Map<string, number>();
  nodes.forEach((n, i) => idToIdx.set(n.id, i));

  const seen = new Set<string>();
  const dagEdges: CondensationEdge[] = [];

  for (const e of edges) {
    const u = idToIdx.get(e.source);
    const v = idToIdx.get(e.target);
    if (u == null || v == null) continue;
    const cu = kos.comp[u];
    const cv = kos.comp[v];
    if (cu !== cv) {
      const key = `${cu}->${cv}`;
      if (!seen.has(key)) {
        seen.add(key);
        dagEdges.push({ sourceScc: cu, targetScc: cv });
      }
    }
  }

  return { sccNodes: comps, sccEdges: dagEdges };
}

/* =================== Public DWSC API =================== */

/**
 * Run the full DWSC pipeline on a graph:
 * 1) Policy filter + utilities → feasible graph
 * 2) Kosaraju → SCC IDs
 * 3) compute SCC metrics & scores
 * 4) build condensation DAG
 */
export function runDWSC(
  raw: GraphT,
  policy: PolicyParams
): DwscResult {
  const feasible = buildFeasibleGraph(raw, policy);
  const kos = kosaraju(feasible.nodes, feasible.edges);
  const comps = computeSccComponents(feasible.nodes, feasible.edges, kos);
  const condensation = buildCondensation(feasible.nodes, feasible.edges, kos, comps);

  return {
    feasibleGraph: feasible,
    components: comps,
    condensation,
  };
}


