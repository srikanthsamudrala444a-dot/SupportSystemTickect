import React, { useState, useEffect } from 'react';
import { ticketAPI } from './api';

export function TicketList({ refreshTrigger }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    category: '',
    priority: '',
    status: '',
    search: '',
  });
  
  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    
    try {
      const response = await ticketAPI.getTickets(filters);
      setTickets(response.data.results || response.data);
    } catch (err) {
      setError('Failed to fetch tickets');
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchTickets();
  }, [refreshTrigger, filters]);
  
  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  
  const handleStatusChange = async (id, newStatus) => {
    try {
      await ticketAPI.updateTicket(id, { status: newStatus });
      fetchTickets();
    } catch (err) {
      console.error('Status update error:', err);
      setError('Failed to update ticket status');
    }
  };
  
  const truncateText = (text, length = 100) => {
    return text.length > length ? text.substring(0, length) + '...' : text;
  };
  
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };
  
  const getPriorityColor = (priority) => {
    const colors = {
      low: '#3498db',
      medium: '#f39c12',
      high: '#e74c3c',
      critical: '#c0392b',
    };
    return colors[priority] || '#95a5a6';
  };
  
  return (
    <div className="list-container">
      <h2>Support Tickets</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      
      <div className="filters">
        <input
          type="text"
          name="search"
          value={filters.search}
          onChange={handleFilterChange}
          placeholder="Search title or description..."
          className="filter-input"
        />
        
        <select
          name="category"
          value={filters.category}
          onChange={handleFilterChange}
          className="filter-select"
        >
          <option value="">All Categories</option>
          <option value="billing">Billing</option>
          <option value="technical">Technical</option>
          <option value="account">Account</option>
          <option value="general">General</option>
        </select>
        
        <select
          name="priority"
          value={filters.priority}
          onChange={handleFilterChange}
          className="filter-select"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>
        
        <select
          name="status"
          value={filters.status}
          onChange={handleFilterChange}
          className="filter-select"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
        
        <button onClick={fetchTickets} className="btn btn-secondary" disabled={loading}>
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>
      
      {loading && <p className="loading">Loading tickets...</p>}
      
      {!loading && tickets.length === 0 && (
        <p className="no-data">No tickets found. Create one to get started!</p>
      )}
      
      {!loading && tickets.length > 0 && (
        <div className="tickets-grid">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="ticket-card">
              <div className="ticket-header">
                <h3 className="ticket-title">#{ticket.id} - {ticket.title}</h3>
                <span
                  className="priority-badge"
                  style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                >
                  {ticket.priority}
                </span>
              </div>
              
              <p className="ticket-description">{truncateText(ticket.description)}</p>
              
              <div className="ticket-meta">
                <span className="badge category-badge">{ticket.category}</span>
                <span className="timestamp">{formatDate(ticket.created_at)}</span>
              </div>
              
              <div className="ticket-footer">
                <select
                  value={ticket.status}
                  onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                  className="status-select"
                >
                  <option value="open">Open</option>
                  <option value="in_progress">In Progress</option>
                  <option value="resolved">Resolved</option>
                  <option value="closed">Closed</option>
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
