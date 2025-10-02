import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:5000/api",
  withCredentials: true, // send/receive cookies
});

// (Optional) response interceptor for 401 → redirect to login
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err?.response?.status === 401) {
      localStorage.removeItem("adminLoggedIn");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

