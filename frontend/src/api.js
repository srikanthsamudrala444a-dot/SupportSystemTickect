import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/tickets';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const ticketAPI = {
  // Create a new ticket
  createTicket: (ticketData) => api.post('/', ticketData),
  
  // Get all tickets with optional filters
  getTickets: (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    
    const queryString = params.toString();
    return api.get(`/${queryString ? '?' + queryString : ''}`);
  },
  
  // Update a ticket (partial update)
  updateTicket: (id, data) => api.patch(`/${id}/`, data),
  
  // Get ticket statistics
  getStats: () => api.get('/stats/'),
  
  // Classify ticket using LLM
  classifyTicket: (description) => api.post('/classify/', { description }),
};

export default api;
