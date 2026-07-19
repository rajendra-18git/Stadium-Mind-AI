import React, { useState, useEffect } from 'react';

export function SustainabilityTransit({ incidents = [] }) {
  // Live IoT Waste bin simulation state
  const [bins, setBins] = useState([
    { id: 'bin-1', type: 'Recycling', level: 52, cap: 200 },
    { id: 'bin-2', type: 'Compostable', level: 68, cap: 150 },
    { id: 'bin-3', type: 'General Waste', level: 41, cap: 300 }
  ]);

  // Carbon calculator state
  const [distance, setDistance] = useState(15);
  const [transportMode, setTransportMode] = useState('train');
  const [co2Saved, setCo2Saved] = useState(0);

  // Simulate IoT bin levels ticking upwards slowly
  useEffect(() => {
    const interval = setInterval(() => {
      setBins(prev => prev.map(bin => {
        // Increment fill rate slightly, capping at 100%
        const increment = Math.floor(Math.random() * 2) + 1;
        const newLevel = Math.min(100, bin.level + (Math.random() > 0.6 ? increment : 0));
        return { ...bin, level: newLevel };
      }));
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Calculate carbon offset dynamically
  useEffect(() => {
    // Emissions factor in lbs CO2 per mile per passenger
    // Car: 0.85, Bus: 0.30, Train: 0.15, Flight: 0.95, Walk/Cycle: 0
    let factor = 0;
    switch(transportMode) {
      case 'walk': factor = 0; break;
      case 'train': factor = 0.15; break;
      case 'bus': factor = 0.30; break;
      case 'car': factor = 0.85; break;
      default: factor = 0.15;
    }

    const baselineEmissions = distance * 0.85; // baseline is driving a car alone
    const modeEmissions = distance * factor;
    const savings = Math.max(0, baselineEmissions - modeEmissions);
    setCo2Saved(Number(savings.toFixed(2)));
  }, [distance, transportMode]);

  // Transit delay alert checker
  const isTransitDelayed = incidents.some(i => i.title.toLowerCase().includes('transit') || i.description.toLowerCase().includes('bus') || i.description.toLowerCase().includes('metro'));

  return (
    <div className="sustainability-transit-view">
      <div className="dashboard-columns">
        
        {/* Left: EcoTrack Carbon Footprint Calculator */}
        <div className="card carbon-calc-card">
          <div className="card-header">
            <h3>🌱 EcoTrack Fan Carbon Estimator</h3>
            <span className="badge badge-secondary">Telugu Prior Concept</span>
          </div>
          
          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Calculate the carbon impact of your travel to the FIFA World Cup venue and check how public transit helps the planet.
          </p>

          <div className="carbon-form">
            <div className="form-group">
              <label>Match-day Travel Distance (miles):</label>
              <input 
                type="number" 
                min="1" 
                max="500" 
                value={distance} 
                onChange={(e) => setDistance(Math.max(1, parseInt(e.target.value) || 0))}
                className="config-text-input text-white w-full"
              />
            </div>

            <div className="form-group">
              <label>Select Transport Mode:</label>
              <select 
                value={transportMode} 
                onChange={(e) => setTransportMode(e.target.value)}
                className="phone-select w-full"
              >
                <option value="walk">🚶 Walk / Cycle (Zero Emission)</option>
                <option value="train">🚇 Metro Train (Low Emission)</option>
                <option value="bus">🚌 Shuttle Bus (Moderate Emission)</option>
                <option value="car">🚗 Personal Car (High Emission)</option>
              </select>
            </div>

            <div className="carbon-output-card">
              <div className="co2-metric-wrapper">
                <span className="metric-lbl">ESTIMATED CO2 SAVINGS</span>
                <h2 className="metric-val text-green">{co2Saved} lbs</h2>
                <span className="metric-desc">compared to driving a solo gasoline vehicle</span>
              </div>
              <div style={{ marginTop: '1rem', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                🌿 Pro tip: Choosing Metro Link reduces your stadium travel footprint by <strong>82%</strong>!
              </div>
            </div>
          </div>
        </div>

        {/* Right: IoT Live Waste Bins Telemetry */}
        <div className="card waste-telemetry-card">
          <div className="card-header">
            <h3>🗑️ IoT Live Waste Bins Telemetry</h3>
            <span className="badge badge-accent">IoT Sensors</span>
          </div>

          <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem' }}>
            Real-time fill sensors reporting from the concourse food hubs. Bins are cleared when they exceed 80%.
          </p>

          <div className="bins-telemetry-list">
            {bins.map(bin => {
              const isFull = bin.level >= 80;
              const pctColor = isFull ? 'var(--danger)' : bin.level > 60 ? 'var(--warning)' : 'var(--success)';
              return (
                <div key={bin.id} className="bin-item card">
                  <div className="bin-meta" style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
                    <strong style={{ fontSize: '0.9rem' }}>{bin.type} ({bin.id.toUpperCase()})</strong>
                    <span style={{ color: pctColor, fontWeight: 'bold', fontSize: '0.9rem' }}>{bin.level}% Full</span>
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="progress-bar-bg" style={{ backgroundColor: 'rgba(255,255,255,0.05)', height: '10px', borderRadius: '5px', overflow: 'hidden' }}>
                    <div 
                      className="progress-bar-fill" 
                      style={{ 
                        backgroundColor: pctColor, 
                        width: `${bin.level}%`, 
                        height: '100%', 
                        transition: 'width 0.5s ease-in-out' 
                      }}
                    />
                  </div>

                  {isFull && (
                    <div className="bin-alert-text" style={{ color: 'var(--danger)', fontSize: '0.75rem', marginTop: '0.5rem', display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                      ⚠️ Alert: Critical Level. Dispatched cleanup task to Staff Ops.
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Transit Schedule Grid */}
      <div className="card transit-schedule-card" style={{ marginTop: '1.5rem' }}>
        <div className="card-header">
          <h3>🚇 Public Transit Dispersal Board</h3>
          {isTransitDelayed ? (
            <span className="badge badge-danger">⚠️ Transit Alerts Active</span>
          ) : (
            <span className="badge badge-success">✓ On Time</span>
          )}
        </div>

        <div className="transit-schedule-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1rem', marginTop: '1rem' }}>
          
          <div className="transit-link card bg-accent-glow">
            <h4>Metro Link Station (Gate A)</h4>
            <div className="transit-detail-row">
              <span>Lines:</span> <span>Red & Blue Line</span>
            </div>
            <div className="transit-detail-row">
              <span>Frequency:</span> <span>Every 4 mins</span>
            </div>
            <div className="transit-detail-row">
              <span>Status:</span> <span className="text-green">Normal / High Capacity</span>
            </div>
            <p className="transit-advice" style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
              ℹ️ Recommended for North & West Seating sectors.
            </p>
          </div>

          <div className="transit-link card">
            <h4>Bus Terminal (Gate B)</h4>
            <div className="transit-detail-row">
              <span>Lines:</span> <span>World Cup Express Shuttle</span>
            </div>
            <div className="transit-detail-row">
              <span>Frequency:</span> <span>Every 6 mins</span>
            </div>
            <div className="transit-detail-row">
              <span>Status:</span> <span className={isTransitDelayed ? 'text-danger' : 'text-green'}>
                {isTransitDelayed ? '15 min delay due to traffic' : 'On Time'}
              </span>
            </div>
            <p className="transit-advice" style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.5rem' }}>
              ℹ️ Dispersal shuttle to Downtown hotels and parking lots.
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
export default SustainabilityTransit;
