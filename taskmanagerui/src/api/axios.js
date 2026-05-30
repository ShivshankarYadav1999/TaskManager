import axios from 'axios';
import Cookies from 'js-cookie';

const api = axios.create({
  baseURL: 'https://localhost:44300/api', // Replace with your API base URL
  withCredentials: true, // Include cookies in requests
});

// Add a request interceptor to include the CSRF token in headers
api.interceptors.request.use((config) => {
    const token = Cookies.get('token');
    if(token) {
        config.headers.Authorization = "Bearer " + token;
    }
    return config;
})

export default api;
