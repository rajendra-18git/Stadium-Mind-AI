import React from 'react';

export class StadiumMapBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("StadiumMapBoundary caught rendering error: ", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '2rem',
          backgroundColor: 'rgba(239, 68, 68, 0.1)',
          border: '1px solid rgba(239, 68, 68, 0.3)',
          borderRadius: '12px',
          color: '#fca5a5',
          textAlign: 'center',
          margin: '1rem 0'
        }}>
          <h3>⚠️ Map Rendering Error</h3>
          <p style={{ fontSize: '0.9rem', opacity: 0.8, margin: '0.5rem 0' }}>
            {this.state.error?.message || 'An error occurred while drawing the interactive stadium map.'}
          </p>
          <button 
            onClick={() => this.setState({ hasError: false, error: null })}
            style={{
              marginTop: '1rem',
              padding: '0.5rem 1rem',
              backgroundColor: 'rgba(239, 68, 68, 0.2)',
              border: '1px solid #ef4444',
              borderRadius: '6px',
              color: '#fff',
              cursor: 'pointer'
            }}
          >
            Retry Map Render
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
export default StadiumMapBoundary;
