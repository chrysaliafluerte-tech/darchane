import axios from "axios";

const API = axios.create({
  baseURL: "http://localhost:6001/api"
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem("darshan_token");
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export default API;
