import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api/produtos',   // Android Emulator
  // OU use seu IP local se testar no celular: 'http://192.168.1.XXX:3000'
  timeout: 8000,
});

export default api;