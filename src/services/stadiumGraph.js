// Stadium topology and Dijkstra pathfinding engine

// Node types: gate, section, restroom, food, medical, lift, ramp, stairs, corridor, transit
export const stadiumNodes = [
  // Gates (Entry points)
  { id: 'gate-a', name: 'Gate A (North / VIP)', type: 'gate', coords: { x: 500, y: 50 }, closed: false, congestion: 1.0 },
  { id: 'gate-b', name: 'Gate B (East)', type: 'gate', coords: { x: 950, y: 400 }, closed: false, congestion: 1.0 },
  { id: 'gate-c', name: 'Gate C (South)', type: 'gate', coords: { x: 500, y: 750 }, closed: false, congestion: 1.0 },
  { id: 'gate-d', name: 'Gate D (West)', type: 'gate', coords: { x: 50, y: 400 }, closed: false, congestion: 1.0 },

  // Corridors (Concourse connection nodes)
  { id: 'corr-nw', name: 'North-West Concourse', type: 'corridor', coords: { x: 250, y: 200 }, closed: false, congestion: 1.0 },
  { id: 'corr-ne', name: 'North-East Concourse', type: 'corridor', coords: { x: 750, y: 200 }, closed: false, congestion: 1.0 },
  { id: 'corr-se', name: 'South-East Concourse', type: 'corridor', coords: { x: 750, y: 600 }, closed: false, congestion: 1.0 },
  { id: 'corr-sw', name: 'South-West Concourse', type: 'corridor', coords: { x: 250, y: 600 }, closed: false, congestion: 1.0 },

  // Elevators and Ramps (Accessibility nodes)
  { id: 'lift-n', name: 'North Elevator', type: 'lift', coords: { x: 500, y: 150 }, closed: false, congestion: 1.0 },
  { id: 'ramp-s', name: 'South Ramp', type: 'ramp', coords: { x: 500, y: 650 }, closed: false, congestion: 1.0 },
  { id: 'stairs-e', name: 'East Stairs', type: 'stairs', coords: { x: 850, y: 400 }, closed: false, congestion: 1.0 },
  { id: 'stairs-w', name: 'West Stairs', type: 'stairs', coords: { x: 150, y: 400 }, closed: false, congestion: 1.0 },

  // Seating Sections
  { id: 'sec-101', name: 'Section 101', type: 'section', coords: { x: 380, y: 300 }, closed: false, congestion: 1.0 },
  { id: 'sec-102', name: 'Section 102', type: 'section', coords: { x: 620, y: 300 }, closed: false, congestion: 1.0 },
  { id: 'sec-103', name: 'Section 103', type: 'section', coords: { x: 700, y: 400 }, closed: false, congestion: 1.0 },
  { id: 'sec-104', name: 'Section 104', type: 'section', coords: { x: 620, y: 500 }, closed: false, congestion: 1.0 },
  { id: 'sec-105', name: 'Section 105', type: 'section', coords: { x: 380, y: 500 }, closed: false, congestion: 1.0 },
  { id: 'sec-106', name: 'Section 106', type: 'section', coords: { x: 300, y: 400 }, closed: false, congestion: 1.0 },

  // Facilities
  { id: 'food-halal', name: 'Halal Food Corner', type: 'food', coords: { x: 500, y: 250 }, closed: false, congestion: 1.0 },
  { id: 'food-pizza', name: 'World Pizza Cup', type: 'food', coords: { x: 500, y: 550 }, closed: false, congestion: 1.0 },
  { id: 'restroom-n', name: 'Restroom North', type: 'restroom', coords: { x: 300, y: 150 }, closed: false, congestion: 1.0 },
  { id: 'restroom-s', name: 'Restroom South', type: 'restroom', coords: { x: 700, y: 650 }, closed: false, congestion: 1.0 },
  { id: 'medical-n', name: 'Medical Station North', type: 'medical', coords: { x: 500, y: 100 }, closed: false, congestion: 1.0 },

  // Transit Hubs
  { id: 'transit-metro', name: 'Metro Link Station', type: 'transit', coords: { x: 500, y: -20 }, closed: false, congestion: 1.0 },
  { id: 'transit-bus', name: 'Bus Dispersal Terminal', type: 'transit', coords: { x: 980, y: 500 }, closed: false, congestion: 1.0 },

  // Disconnected testing node
  { id: 'island-node', name: 'Isolated Testing Platform', type: 'corridor', coords: { x: 10, y: 10 }, closed: false, congestion: 1.0 }
];

export const stadiumEdges = [
  // Outer Gate to Concourse connections
  { from: 'gate-a', to: 'transit-metro', distance: 10, stairs: false, closed: false },
  { from: 'gate-a', to: 'corr-nw', distance: 30, stairs: false, closed: false },
  { from: 'gate-a', to: 'corr-ne', distance: 30, stairs: false, closed: false },
  { from: 'gate-a', to: 'medical-n', distance: 15, stairs: false, closed: false },

  { from: 'gate-b', to: 'stairs-e', distance: 15, stairs: true, closed: false }, // Stairs connection
  { from: 'gate-b', to: 'transit-bus', distance: 20, stairs: false, closed: false },
  { from: 'gate-b', to: 'corr-ne', distance: 35, stairs: false, closed: false },
  { from: 'gate-b', to: 'corr-se', distance: 35, stairs: false, closed: false },

  { from: 'gate-c', to: 'corr-se', distance: 30, stairs: false, closed: false },
  { from: 'gate-c', to: 'corr-sw', distance: 30, stairs: false, closed: false },
  { from: 'gate-c', to: 'ramp-s', distance: 15, stairs: false, closed: false }, // Ramp connection

  { from: 'gate-d', to: 'stairs-w', distance: 15, stairs: true, closed: false }, // Stairs connection
  { from: 'gate-d', to: 'corr-nw', distance: 35, stairs: false, closed: false },
  { from: 'gate-d', to: 'corr-sw', distance: 35, stairs: false, closed: false },

  // Concourse to Central Corridor / Facilities
  { from: 'corr-nw', to: 'restroom-n', distance: 15, stairs: false, closed: false },
  { from: 'corr-nw', to: 'lift-n', distance: 25, stairs: false, closed: false },
  { from: 'corr-nw', to: 'sec-106', distance: 20, stairs: false, closed: false },

  { from: 'corr-ne', to: 'lift-n', distance: 25, stairs: false, closed: false },
  { from: 'corr-ne', to: 'sec-103', distance: 20, stairs: false, closed: false },

  { from: 'corr-se', to: 'ramp-s', distance: 25, stairs: false, closed: false },
  { from: 'corr-se', to: 'restroom-s', distance: 15, stairs: false, closed: false },
  { from: 'corr-se', to: 'sec-103', distance: 20, stairs: false, closed: false },

  { from: 'corr-sw', to: 'ramp-s', distance: 25, stairs: false, closed: false },
  { from: 'corr-sw', to: 'sec-106', distance: 20, stairs: false, closed: false },

  // Central Vertical Connections
  { from: 'lift-n', to: 'food-halal', distance: 15, stairs: false, closed: false },
  { from: 'food-halal', to: 'sec-101', distance: 20, stairs: false, closed: false },
  { from: 'food-halal', to: 'sec-102', distance: 20, stairs: false, closed: false },

  { from: 'ramp-s', to: 'food-pizza', distance: 15, stairs: false, closed: false },
  { from: 'food-pizza', to: 'sec-104', distance: 20, stairs: false, closed: false },
  { from: 'food-pizza', to: 'sec-105', distance: 20, stairs: false, closed: false },

  // Cross links & Section connections
  { from: 'sec-101', to: 'sec-106', distance: 25, stairs: false, closed: false },
  { from: 'sec-102', to: 'sec-103', distance: 25, stairs: false, closed: false },
  { from: 'sec-104', to: 'sec-103', distance: 25, stairs: false, closed: false },
  { from: 'sec-105', to: 'sec-106', distance: 25, stairs: false, closed: false },

  // Direct Stairs to section connections
  { from: 'stairs-e', to: 'sec-103', distance: 10, stairs: true, closed: false },
  { from: 'stairs-w', to: 'sec-106', distance: 10, stairs: true, closed: false }
];

/**
 * Dijkstra's shortest path algorithm
 * @param {Array} nodes List of nodes
 * @param {Array} edges List of edges
 * @param {string} startId Start node ID
 * @param {string} endId End node ID
 * @param {Object} profile User constraints (e.g. { wheelchair: true })
 * @returns {Object} { path: Array, distance: number }
 */
export function findShortestPath(nodes, edges, startId, endId, profile = {}) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));
  if (!nodeMap.has(startId) || !nodeMap.has(endId)) {
    return { path: null, distance: Infinity };
  }

  const distances = {};
  const previous = {};
  const queue = new Set();

  for (const node of nodes) {
    distances[node.id] = Infinity;
    previous[node.id] = null;
    queue.add(node.id);
  }

  distances[startId] = 0;

  while (queue.size > 0) {
    // Find node with minimum distance in the queue
    let minNodeId = null;
    let minDistance = Infinity;
    for (const nodeId of queue) {
      if (distances[nodeId] < minDistance) {
        minDistance = distances[nodeId];
        minNodeId = nodeId;
      }
    }

    if (minNodeId === null || minNodeId === endId) {
      break;
    }

    queue.delete(minNodeId);
    const currNode = nodeMap.get(minNodeId);

    // If current node is closed (and it's not the start node, which we allow for escape routing)
    if (currNode.closed && minNodeId !== startId) {
      continue;
    }

    // Get all valid outgoing edges (undirected graph representation)
    const activeEdges = edges.filter(edge => {
      if (edge.closed) return false;
      if (profile.wheelchair && edge.stairs) return false; // Wheelchair users avoid stairs
      return (edge.from === minNodeId && queue.has(edge.to)) || 
             (edge.to === minNodeId && queue.has(edge.from));
    });

    for (const edge of activeEdges) {
      const neighborId = edge.from === minNodeId ? edge.to : edge.from;
      const neighborNode = nodeMap.get(neighborId);

      // Skip closed neighbors (unless it's the destination, which is checked)
      if (neighborNode.closed && neighborId !== endId) {
        continue;
      }

      // Calculate path weight factoring in congestion
      const edgeWeight = edge.distance * (currNode.congestion || 1.0) * (neighborNode.congestion || 1.0);
      const altDist = distances[minNodeId] + edgeWeight;

      if (altDist < distances[neighborId]) {
        distances[neighborId] = altDist;
        previous[neighborId] = minNodeId;
      }
    }
  }

  if (distances[endId] === Infinity) {
    return { path: null, distance: Infinity };
  }

  // Reconstruct path
  const path = [];
  let u = endId;
  while (u !== null) {
    path.unshift(u);
    u = previous[u];
  }

  return { path, distance: distances[endId] };
}
