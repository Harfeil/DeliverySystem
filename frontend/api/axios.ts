import axios from 'axios';
import Constants from 'expo-constants';

const isWeb = Constants.platform?.web;

const BASE_URL = isWeb
  ? 'http://localhost:5107/api'  // web access
  : 'http://192.168.1.35:5107/api'; // mobile access

const api = axios.create({
  baseURL: BASE_URL,
  headers: { 'Content-Type': 'application/json' },
});

export default api;
