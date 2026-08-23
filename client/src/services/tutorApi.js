import axios from "axios";

const tutorApi = axios.create({ baseURL: "http://localhost:5000/api" });
tutorApi.interceptors.request.use((config) => {
  const token = sessionStorage.getItem("tutorToken");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default tutorApi;
