import React, { useState, useEffect } from 'react';
import { ticketAPI } from './api';

export function StatsDashboard({ refreshTrigger }) {
  const [stats, setStats] = useState({
    total_tickets: 0,
    open_tickets: 0,
    avg_tickets_per_day: 0,
    priority_breakdown: {},
    category_breakdown: {},
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const fetchStats = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await ticketAPI.getStats();
      setStats(response.data);
    } catch (err) {
      setError('Failed to fetch statistics');
      console.error('Stats error:', err);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);
  
  return (
    <div className="stats-container">
      <h2>Dashboard Statistics</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      
      {loading && <p className="loading">Loading statistics...</p>}
      
      {!loading && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-value">{stats.total_tickets}</div>
              <div className="stat-label">Total Tickets</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value">{stats.open_tickets}</div>
              <div className="stat-label">Open Tickets</div>
            </div>
            
            <div className="stat-card">
              <div className="stat-value">{stats.avg_tickets_per_day}</div>
              <div className="stat-label">Avg per Day</div>
            </div>
          </div>
          
          <div className="breakdown-row">
            <div className="breakdown-card">
              <h4>Priority Breakdown</h4>
              <ul className="breakdown-list">
                {Object.entries(stats.priority_breakdown || {}).map(([priority, count]) => (
                  <li key={priority}>
                    <span className="breakdown-label">{priority.charAt(0).toUpperCase() + priority.slice(1)}</span>
                    <span className="breakdown-count">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="breakdown-card">
              <h4>Category Breakdown</h4>
              <ul className="breakdown-list">
                {Object.entries(stats.category_breakdown || {}).map(([category, count]) => (
                  <li key={category}>
                    <span className="breakdown-label">{category.charAt(0).toUpperCase() + category.slice(1)}</span>
                    <span className="breakdown-count">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          
          <button onClick={fetchStats} className="btn btn-secondary">
            Refresh Stats
          </button>
        </>
      )}
    </div>
  );
}
