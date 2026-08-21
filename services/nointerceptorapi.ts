import axios from 'axios';

const NoInterceptorApi = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
  },
});

export default NoInterceptorApi;