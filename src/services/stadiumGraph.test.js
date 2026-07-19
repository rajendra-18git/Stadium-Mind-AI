import { describe, it, expect } from 'vitest';
import { findShortestPath, stadiumNodes, stadiumEdges } from './stadiumGraph.js';

describe('Stadium Graph Pathfinding Engine (Dijkstra)', () => {
  
  it('should find a normal path from Gate A to Section 101', () => {
    // Standard routing test
    const { path, distance } = findShortestPath(stadiumNodes, stadiumEdges, 'gate-a', 'sec-101');
    expect(path).toBeDefined();
    expect(path).toContain('gate-a');
    expect(path).toContain('sec-101');
    expect(path[0]).toBe('gate-a');
    expect(path[path.length - 1]).toBe('sec-101');
    expect(distance).toBeLessThan(Infinity);
    expect(distance).toBeGreaterThan(0);
  });

  it('should route around a closed node (closed gate/concourse reroute)', () => {
    // If corr-nw is closed, path from gate-a to sec-106 should re-route via corr-ne
    // Clone nodes and mark corr-nw closed
    const clonedNodes = stadiumNodes.map(node => 
      node.id === 'corr-nw' ? { ...node, closed: true } : node
    );

    const normalResult = findShortestPath(stadiumNodes, stadiumEdges, 'gate-a', 'sec-106');
    const reroutedResult = findShortestPath(clonedNodes, stadiumEdges, 'gate-a', 'sec-106');

    expect(normalResult.path).toContain('corr-nw');
    expect(reroutedResult.path).not.toContain('corr-nw');
    expect(reroutedResult.path).toBeDefined();
    expect(reroutedResult.distance).toBeGreaterThan(normalResult.distance); // Re-routing should take a longer path
    expect(reroutedResult.path[reroutedResult.path.length - 1]).toBe('sec-106');
  });

  it('should plan accessibility-only paths (wheelchair avoids stairs)', () => {
    // Accessing sec-103 from gate-b:
    // Standard path goes gate-b -> stairs-e -> sec-103 (distance: 15 + 10 = 25, contains stairs)
    // Wheelchair path must avoid stairs-e and go via corr-ne -> lift-n -> food-halal -> sec-102 -> sec-103
    
    const normalResult = findShortestPath(stadiumNodes, stadiumEdges, 'gate-b', 'sec-103', { wheelchair: false });
    const wheelchairResult = findShortestPath(stadiumNodes, stadiumEdges, 'gate-b', 'sec-103', { wheelchair: true });

    expect(normalResult.path).toContain('stairs-e');
    
    expect(wheelchairResult.path).toBeDefined();
    expect(wheelchairResult.path).not.toContain('stairs-e');
    expect(wheelchairResult.path).toContain('corr-ne');
    expect(wheelchairResult.distance).toBeGreaterThan(normalResult.distance);
  });

  it('should handle no-path-exists gracefully when sections are completely blocked', () => {
    // Force disconnect by closing all concourses
    const blockedNodes = stadiumNodes.map(node => 
      ['corr-nw', 'corr-ne', 'corr-se', 'corr-sw', 'stairs-e', 'stairs-w', 'lift-n', 'ramp-s'].includes(node.id) 
        ? { ...node, closed: true } 
        : node
    );

    const result = findShortestPath(blockedNodes, stadiumEdges, 'gate-a', 'sec-101');
    expect(result.path).toBeNull();
    expect(result.distance).toBe(Infinity);
  });

  it('should handle a disconnected node with no links', () => {
    // 'island-node' is a disconnected node in the node array
    const result = findShortestPath(stadiumNodes, stadiumEdges, 'gate-a', 'island-node');
    expect(result.path).toBeNull();
    expect(result.distance).toBe(Infinity);
  });
});
