import React, { useState, useCallback } from 'react';
import { ticketAPI } from './api';
import './styles.css';

export function TicketForm({ onTicketCreated }) {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'general',
    priority: 'medium',
  });
  
  const [loading, setLoading] = useState(false);
  const [classifying, setClassifying] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    setError('');
  };
  
  const handleClassify = useCallback(async () => {
    if (!formData.description.trim()) {
      setError('Please enter a description first');
      return;
    }
    
    setClassifying(true);
    setError('');
    
    try {
      const response = await ticketAPI.classifyTicket(formData.description);
      const { category, priority } = response.data;
      
      if (category || priority) {
        setFormData((prev) => ({
          ...prev,
          category: category || prev.category,
          priority: priority || prev.priority,
        }));
      } else {
        setError('LLM classification unavailable. Please select manually.');
      }
    } catch (err) {
      setError('Classification failed. Please select manually.');
      console.error('Classification error:', err);
    } finally {
      setClassifying(false);
    }
  }, [formData.description]);
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    
    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required');
      return;
    }
    
    if (formData.title.length > 200) {
      setError('Title must be 200 characters or less');
      return;
    }
    
    setLoading(true);
    
    try {
      await ticketAPI.createTicket(formData);
      setSuccess('Ticket created successfully!');
      setFormData({
        title: '',
        description: '',
        category: 'general',
        priority: 'medium',
      });
      
      if (onTicketCreated) {
        onTicketCreated();
      }
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to create ticket');
      console.error('Submission error:', err);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="form-container">
      <h2>Create Support Ticket</h2>
      
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}
      
      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            type="text"
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Brief title of the issue"
            maxLength={200}
            required
          />
          <small>{formData.title.length}/200</small>
        </div>
        
        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Detailed description of the issue"
            rows={5}
            required
          />
        </div>
        
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category</label>
            <select
              id="category"
              name="category"
              value={formData.category}
              onChange={handleInputChange}
            >
              <option value="billing">Billing</option>
              <option value="technical">Technical</option>
              <option value="account">Account</option>
              <option value="general">General</option>
            </select>
          </div>
          
          <div className="form-group">
            <label htmlFor="priority">Priority</label>
            <select
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleInputChange}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
        
        <div className="form-actions">
          <button
            type="button"
            onClick={handleClassify}
            disabled={classifying || loading || !formData.description.trim()}
            className="btn btn-secondary"
          >
            {classifying ? 'Classifying...' : 'Auto-Classify'}
          </button>
          
          <button
            type="submit"
            disabled={loading || classifying}
            className="btn btn-primary"
          >
            {loading ? 'Submitting...' : 'Submit Ticket'}
          </button>
        </div>
      </form>
    </div>
  );
}
