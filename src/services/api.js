import axios from 'axios';

const api = axios.create({
  baseURL: 'http://172.23.192.1:3000/api/produtos',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default api;
