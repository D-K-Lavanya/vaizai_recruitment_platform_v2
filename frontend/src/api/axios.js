import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api',
  withCredentials: true,
  timeout: 10000,
});

// Contextual role state (isolated per JS memory/tab)
let activeRoleContext = null;

/**
 * Update the active role context for this specific tab/session instance
 * @param {'recruiter' | 'candidate'} role 
 */
export const setRoleContext = (role) => {
  activeRoleContext = role;
  if (role) {
    sessionStorage.setItem('active_role', role);
  }
};

// Request Interceptor: Dynamically map Authorization headers to partitioned storage
api.interceptors.request.use(
  (config) => {
    // Priority 1: Use the in-memory context (specific to this tab)
    // Priority 2: Fallback to the last active role saved in sessionStorage (tab-isolated)
    const role = activeRoleContext || sessionStorage.getItem('active_role');
    
    if (role === 'recruiter') {
      const token = localStorage.getItem('recruiter_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    } else if (role === 'candidate') {
      const token = localStorage.getItem('candidate_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // Explicitly tag the request with the intended role context for backend logging/debugging
    if (role) {
      config.headers['X-Layout-Context'] = role;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
