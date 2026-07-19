import React from 'react';

export const StadiumMap = React.memo(function StadiumMap({ 
  nodes = [], 
  edges = [], 
  highlightedPath = null, 
  onNodeClick = null, 
  selectedNodeId = null,
  userLocationId = null,
  userDestinationId = null
}) {
  const nodeMap = new Map(nodes.map(n => [n.id, n]));

  // Helper to check if an edge is part of the highlighted path
  const isEdgeHighlighted = (nodeAId, nodeBId) => {
    if (!highlightedPath || highlightedPath.length < 2) return false;
    for (let i = 0; i < highlightedPath.length - 1; i++) {
      const u = highlightedPath[i];
      const v = highlightedPath[i + 1];
      if ((u === nodeAId && v === nodeBId) || (u === nodeBId && v === nodeAId)) {
        return true;
      }
    }
    return false;
  };

  // Node type colors and icons
  const getNodeStyles = (node) => {
    const isSelected = selectedNodeId === node.id;
    const isUserLoc = userLocationId === node.id;
    const isUserDest = userDestinationId === node.id;
    const hasAlert = node.closed || node.congestion > 2.0;

    let fill = 'var(--bg-card)';
    let stroke = 'var(--text-muted)';
    let size = 12;
    let strokeWidth = 2;

    if (node.type === 'gate') {
      fill = 'var(--primary-dark)';
      stroke = 'var(--primary)';
      size = 15;
    } else if (node.type === 'section') {
      fill = 'var(--bg-accent)';
      stroke = 'var(--primary-light)';
      size = 14;
    } else if (node.type === 'lift' || node.type === 'ramp') {
      fill = 'rgba(217, 119, 6, 0.2)';
      stroke = 'var(--warning)';
      size = 13;
    } else if (node.type === 'stairs') {
      fill = 'rgba(107, 114, 128, 0.2)';
      stroke = '#6b7280';
      size = 11;
    } else if (node.type === 'food') {
      fill = 'rgba(236, 72, 153, 0.2)';
      stroke = '#ec4899';
      size = 13;
    } else if (node.type === 'restroom') {
      fill = 'rgba(59, 130, 246, 0.2)';
      stroke = '#3b82f6';
      size = 12;
    } else if (node.type === 'medical') {
      fill = 'rgba(239, 68, 68, 0.2)';
      stroke = '#ef4444';
      size = 13;
    } else if (node.type === 'transit') {
      fill = 'rgba(16, 185, 129, 0.2)';
      stroke = 'var(--success)';
      size = 15;
    }

    if (node.closed) {
      fill = 'rgba(220, 38, 38, 0.3)';
      stroke = '#dc2626';
    } else if (node.congestion > 2.0) {
      fill = 'rgba(249, 115, 22, 0.3)';
      stroke = '#f97316';
    }

    if (isUserLoc) {
      stroke = 'var(--primary)';
      fill = 'var(--primary)';
      size = 18;
      strokeWidth = 4;
    } else if (isUserDest) {
      stroke = 'var(--accent)';
      fill = 'var(--accent)';
      size = 18;
      strokeWidth = 4;
    } else if (isSelected) {
      stroke = '#ffffff';
      strokeWidth = 3;
      size = 16;
    }

    return { fill, stroke, size, strokeWidth, hasAlert };
  };

  return (
    <div className="stadium-map-container" style={{ position: 'relative', width: '100%' }}>
      <svg 
        viewBox="0 0 1000 800" 
        className="stadium-svg"
        style={{
          width: '100%',
          height: 'auto',
          backgroundColor: 'var(--bg-map)',
          borderRadius: '16px',
          border: '1px solid var(--border-color)',
          boxShadow: 'var(--shadow-lg)'
        }}
      >
        <defs>
          {/* Glowing filter for paths */}
          <filter id="glow-path" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
          
          {/* Glowing filter for warning alerts */}
          <filter id="glow-alert" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Stadium Outer Ring Wall */}
        <ellipse cx="500" cy="400" rx="460" ry="360" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="15" />
        <ellipse cx="500" cy="400" rx="450" ry="350" fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="2" />
        
        {/* Inner Seating Ring Wall */}
        <ellipse cx="500" cy="400" rx="280" ry="200" fill="none" stroke="rgba(255, 255, 255, 0.05)" strokeWidth="8" />

        {/* The Pitch (Center Field) */}
        <g id="football-pitch">
          {/* Grass Field */}
          <rect x="380" y="340" width="240" height="120" rx="6" fill="#14532d" stroke="#22c55e" strokeWidth="2" opacity="0.8" />
          {/* Midline */}
          <line x1="500" y1="340" x2="500" y2="460" stroke="#22c55e" strokeWidth="1.5" opacity="0.6" />
          {/* Center Circle */}
          <circle cx="500" cy="400" r="30" fill="none" stroke="#22c55e" strokeWidth="1.5" opacity="0.6" />
          {/* Penalty boxes */}
          <rect x="380" y="370" width="30" height="60" fill="none" stroke="#22c55e" strokeWidth="1.5" opacity="0.6" />
          <rect x="590" y="370" width="30" height="60" fill="none" stroke="#22c55e" strokeWidth="1.5" opacity="0.6" />
        </g>

        {/* Congestion Heatmap Overlays */}
        {nodes.map(node => {
          if (node.congestion > 2.0 && !node.closed) {
            const color = node.congestion > 4.0 ? 'rgba(239, 68, 68, 0.35)' : 'rgba(249, 115, 22, 0.25)';
            const radius = 30 + node.congestion * 8;
            return (
              <g key={`heatmap-${node.id}`}>
                <circle 
                  cx={node.coords.x} 
                  cy={node.coords.y} 
                  r={radius} 
                  fill={color} 
                  style={{ pointerEvents: 'none' }}
                />
                <circle 
                  cx={node.coords.x} 
                  cy={node.coords.y} 
                  r={radius} 
                  fill="none" 
                  stroke={node.congestion > 4.0 ? '#ef4444' : '#f97316'} 
                  strokeWidth="1" 
                  strokeDasharray="4 4"
                  opacity="0.5"
                  style={{ pointerEvents: 'none' }}
                />
              </g>
            );
          }
          return null;
        })}

        {/* Edge Lines (Stadium walkways) */}
        <g id="edges-layer">
          {edges.map((edge, idx) => {
            const fromNode = nodeMap.get(edge.from);
            const toNode = nodeMap.get(edge.to);

            if (!fromNode || !toNode) return null;

            const isHighlighted = isEdgeHighlighted(edge.from, edge.to);
            let strokeColor = 'rgba(255, 255, 255, 0.1)';
            let strokeWidth = 1.5;
            let dashArray = edge.stairs ? '3 3' : 'none';

            if (edge.closed) {
              strokeColor = 'rgba(239, 68, 68, 0.2)';
              dashArray = '5 5';
            } else if (isHighlighted) {
              strokeColor = 'var(--primary-light)';
              strokeWidth = 5;
            } else if (edge.stairs) {
              strokeColor = 'rgba(156, 163, 175, 0.3)';
            }

            return (
              <g key={`edge-${idx}`}>
                {/* Underlay glow for highlighted paths */}
                {isHighlighted && (
                  <line 
                    x1={fromNode.coords.x} 
                    y1={fromNode.coords.y} 
                    x2={toNode.coords.x} 
                    y2={toNode.coords.y} 
                    stroke="var(--primary)" 
                    strokeWidth={10} 
                    strokeLinecap="round" 
                    opacity="0.4"
                    filter="url(#glow-path)"
                  />
                )}
                <line 
                  x1={fromNode.coords.x} 
                  y1={fromNode.coords.y} 
                  x2={toNode.coords.x} 
                  y2={toNode.coords.y} 
                  stroke={strokeColor} 
                  strokeWidth={strokeWidth} 
                  strokeDasharray={dashArray}
                  strokeLinecap="round"
                  className={isHighlighted ? 'animated-path' : ''}
                />
              </g>
            );
          })}
        </g>

        {/* Alert Halo Rings */}
        {nodes.map(node => {
          if (node.closed) {
            return (
              <circle 
                key={`alert-halo-${node.id}`}
                cx={node.coords.x} 
                cy={node.coords.y} 
                r="22" 
                fill="none" 
                stroke="#dc2626" 
                strokeWidth="2" 
                opacity="0.8"
                filter="url(#glow-alert)"
                className="pulse-ring"
              />
            );
          }
          return null;
        })}

        {/* Node Circles / Pins */}
        <g id="nodes-layer">
          {nodes.map(node => {
            const { fill, stroke, size, strokeWidth, hasAlert } = getNodeStyles(node);

            return (
              <g 
                key={`node-${node.id}`} 
                transform={`translate(${node.coords.x}, ${node.coords.y})`}
                onClick={() => onNodeClick && onNodeClick(node)}
                style={{ cursor: 'pointer' }}
                className="map-node-group"
              >
                {/* Interactive hit area */}
                <circle cx="0" cy="0" r={size + 8} fill="transparent" />

                {/* Main Node Circle */}
                <circle 
                  cx="0" 
                  cy="0" 
                  r={size} 
                  fill={fill} 
                  stroke={stroke} 
                  strokeWidth={strokeWidth} 
                  className={hasAlert ? 'pulse-node' : ''}
                />

                {/* Inner icons for specific types */}
                {node.closed && (
                  <path d="M-4 -4 L4 4 M-4 4 L4 -4" stroke="#dc2626" strokeWidth="2.5" strokeLinecap="round" />
                )}
                {!node.closed && node.type === 'lift' && (
                  <path d="M-3 -4 L3 -4 M0 -4 L0 4 M-3 4 L3 4" stroke="var(--warning)" strokeWidth="1.5" />
                )}
                {!node.closed && node.type === 'medical' && (
                  <path d="M-4 0 L4 0 M0 -4 L0 4" stroke="#ef4444" strokeWidth="2" />
                )}

                {/* Node Identifier Label (Short code or initials) */}
                <text 
                  y={size + 14} 
                  textAnchor="middle" 
                  fill="var(--text-secondary)" 
                  fontSize="10" 
                  fontWeight="600"
                  style={{ pointerEvents: 'none', userSelect: 'none' }}
                >
                  {node.id.toUpperCase()}
                </text>
              </g>
            );
          })}
        </g>

        {/* Legend Overlay */}
        <g transform="translate(30, 710)" style={{ pointerEvents: 'none' }}>
          <rect x="0" y="0" width="360" height="70" rx="8" fill="rgba(15, 23, 42, 0.85)" stroke="var(--border-color)" strokeWidth="1" />
          
          <circle cx="20" cy="20" r="6" fill="var(--primary)" />
          <text x="32" y="24" fill="var(--text-secondary)" fontSize="11">Your Location</text>
          
          <circle cx="120" cy="20" r="6" fill="var(--accent)" />
          <text x="132" y="24" fill="var(--text-secondary)" fontSize="11">Destination</text>

          <circle cx="220" cy="20" r="6" fill="none" stroke="#dc2626" strokeWidth="2" className="pulse-ring" />
          <text x="232" y="24" fill="var(--text-secondary)" fontSize="11">Closed / Blocked</text>

          <circle cx="20" cy="50" r="6" fill="rgba(217, 119, 6, 0.2)" stroke="var(--warning)" strokeWidth="2" />
          <text x="32" y="54" fill="var(--text-secondary)" fontSize="11">Lift / Ramp</text>

          <circle cx="120" cy="50" r="6" fill="rgba(16, 185, 129, 0.2)" stroke="var(--success)" strokeWidth="2" />
          <text x="132" y="54" fill="var(--text-secondary)" fontSize="11">Transit Link</text>

          <circle cx="220" cy="50" r="6" fill="rgba(249, 115, 22, 0.3)" stroke="#f97316" strokeWidth="2" />
          <text x="232" y="54" fill="var(--text-secondary)" fontSize="11">Congested Area</text>
        </g>
      </svg>
    </div>
  );
});
