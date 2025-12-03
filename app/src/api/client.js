import axios from "axios";

let authToken = null;

// change this to your machine IP as before
const API_BASE_URL = "http://192.168.0.129:4000/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
});

export function setAuthToken(token) {
  authToken = token;
}

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${authToken}`;
  }
  return config;
});
