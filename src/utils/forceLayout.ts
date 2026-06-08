/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { VisualASTNode, VisualLink } from '../types';

/**
 * Returns half dimensions for rectangular/circular nodes to prevent overlapping.
 */
function getNodeHalfDims(node: VisualASTNode) {
  if (node.type === 'receptor') return { w: 75, h: 26 };
  if (node.type === 'ligand') return { w: 65, h: 20 };
  if (node.type === 'cell') return { w: 80, h: 30 };
  if (node.type === 'nucleus') return { w: 32, h: 32 };
  if (node.type === 'drug_delivery') return { w: 34, h: 34 };
  return { w: 70, h: 24 }; // default protein/enzyme
}

/**
 * Executes a single step of a force-directed layout simulation.
 * - Repels nodes from each other to prevent overlaps
 * - Attracts connected nodes to show logical groupings
 * - Pulls nodes gently toward their center of gravity
 */
export function stepForceLayout(
  nodes: VisualASTNode[],
  links: VisualLink[],
  width: number = 600,
  height: number = 500,
  alpha: number = 0.1, // Cooling factor
  nodeRadius: number = 65,
  springStrength: number = 0.04,
  repulsionConstant: number = 6000
): VisualASTNode[] {
  // Create deep copies to avoid mutating previous render states immediately
  const updated = nodes.map(n => ({
    ...n,
    vx: 0,
    vy: 0,
  }));

  const nodeMap = new Map<string, VisualASTNode>();
  updated.forEach(n => nodeMap.set(n.id, n));

  // 1. Repulsion force between ALL pairs of nodes (N-body repulsion)
  for (let i = 0; i < updated.length; i++) {
    const nodeA = updated[i];
    for (let j = i + 1; j < updated.length; j++) {
      const nodeB = updated[j];

      const dx = nodeB.x - nodeA.x;
      const dy = nodeB.y - nodeA.y;
      // Add a small epsilon to avoid divide by zero if objects overlap exactly
      const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);

      // Force is inversely proportional to square of distance
      const force = repulsionConstant / (distance * distance);
      const forceX = (dx / distance) * force;
      const forceY = (dy / distance) * force;

      // Apply equal and opposite repelling forces
      nodeA.vx = (nodeA.vx || 0) - forceX;
      nodeA.vy = (nodeA.vy || 0) - forceY;

      nodeB.vx = (nodeB.vx || 0) + forceX;
      nodeB.vy = (nodeB.vy || 0) + forceY;
    }
  }

  // 2. Attraction force between nodes sharing connections (Spring force)
  links.forEach(link => {
    const sourceId = typeof link.source === 'object' ? (link.source as any).id : link.source;
    const targetId = typeof link.target === 'object' ? (link.target as any).id : link.target;

    const sourceNode = nodeMap.get(sourceId);
    const targetNode = nodeMap.get(targetId);

    if (sourceNode && targetNode) {
      const dx = targetNode.x - sourceNode.x;
      const dy = targetNode.y - sourceNode.y;
      const distance = Math.max(Math.sqrt(dx * dx + dy * dy), 1);

      // Target optimal distance for synaptic connectivity
      const desiredDistance = 180;
      const force = (distance - desiredDistance) * springStrength;

      const forceX = (dx / distance) * force;
      const forceY = (dy / distance) * force;

      sourceNode.vx = (sourceNode.vx || 0) + forceX;
      sourceNode.vy = (sourceNode.vy || 0) + forceY;

      targetNode.vx = (targetNode.vx || 0) - forceX;
      targetNode.vy = (targetNode.vy || 0) - forceY;
    }
  });

  // 3. Center gravity pulling everything slightly toward canvas center (250, 250)
  const centerX = width / 2;
  const centerY = height / 2;
  const gravityStrength = 0.015;

  updated.forEach(node => {
    if (node.fx !== undefined && node.fx !== null) {
      node.x = node.fx;
      if (node.fy !== undefined && node.fy !== null) {
        node.y = node.fy;
      }
      return; // Node is pinned by user dragging
    }

    const dx = centerX - node.x;
    const dy = centerY - node.y;

    node.vx = (node.vx || 0) + dx * gravityStrength;
    node.vy = (node.vy || 0) + dy * gravityStrength;

    // Apply damping and integrate velocities
    node.x += (node.vx || 0) * alpha;
    node.y += (node.vy || 0) * alpha;
  });

  // 4. Strict Rectangular Collision Resolution Layer
  // Performs relaxation iterations to ensure there are no overlapping bounding boxes left
  for (let iter = 0; iter < 4; iter++) {
    for (let i = 0; i < updated.length; i++) {
      const nodeA = updated[i];
      if (nodeA.fx !== undefined && nodeA.fx !== null) continue; // Pinned by user dragging

      const dimA = getNodeHalfDims(nodeA);

      for (let j = 0; j < updated.length; j++) {
        if (i === j) continue;
        const nodeB = updated[j];

        const dimB = getNodeHalfDims(nodeB);

        // Required minimal gap for perfect aesthetic whitespace
        const minDx = dimA.w + dimB.w + 26; // horizontal padding
        const minDy = dimA.h + dimB.h + 22; // vertical padding

        const dx = nodeB.x - nodeA.x;
        const dy = nodeB.y - nodeA.y;

        const overlapX = minDx - Math.abs(dx);
        const overlapY = minDy - Math.abs(dy);

        if (overlapX > 0 && overlapY > 0) {
          // Overlap detected! Displace along axis of minor intersection
          if (overlapX < overlapY) {
            const push = overlapX * 0.5;
            const dirX = dx >= 0 ? -1 : 1;

            if (nodeB.fx !== undefined && nodeB.fx !== null) {
              nodeA.x += dirX * overlapX;
            } else {
              nodeA.x += dirX * push;
              nodeB.x -= dirX * push;
            }
          } else {
            const push = overlapY * 0.5;
            const dirY = dy >= 0 ? -1 : 1;

            if (nodeB.fx !== undefined && nodeB.fx !== null) {
              nodeA.y += dirY * overlapY;
            } else {
              nodeA.y += dirY * push;
              nodeB.y -= dirY * push;
            }
          }
        }
      }
    }
  }

  // 5. Final boundary constraint keeping components inside spatial explorer
  updated.forEach(node => {
    node.x = Math.max(90, Math.min(width - 90, node.x));
    node.y = Math.max(90, Math.min(height - 90, node.y));
  });

  return updated;
}
