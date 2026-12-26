import axios, { type AxiosInstance } from "axios";

/** Branch a super admin chose to look at; absent, they see all of them. */
export const BRANCH_KEY = "selectedBranchId";

const axiosInstance: AxiosInstance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  // A free Render service sleeps when idle and takes about a minute to wake.
  timeout: 90000,
  headers: {
    "Content-Type": "application/json",
    // Quand l'API est exposée par un tunnel ngrok gratuit, ngrok intercale une
    // page d'avertissement devant les requêtes GET venant d'un navigateur. Nos
    // appels en portent la signature, et recevraient donc du HTML à la place du
    // JSON attendu. Cet en-tête la désactive, pour nos requêtes uniquement.
    // Sans tunnel, il est simplement ignoré.
    "ngrok-skip-browser-warning": "true",
  },
});

// Le backend .NET a PropertyNamingPolicy = null (voir Program.cs), donc il renvoie
// du JSON en PascalCase (Success, Data, User, Token, Username...) au lieu du camelCase
// habituel. On convertit récursivement toutes les réponses en camelCase ici, une seule
// fois, pour que tous les services frontend puissent utiliser du camelCase normalement.
function toCamelCase(input: unknown): unknown {
  if (Array.isArray(input)) {
    return input.map(toCamelCase);
  }
  if (input !== null && typeof input === "object" && !(input instanceof Date)) {
    return Object.fromEntries(
      Object.entries(input).map(([key, value]) => {
        const camelKey = key.charAt(0).toLowerCase() + key.slice(1);
        return [camelKey, toCamelCase(value)];
      }),
    );
  }
  return input;
}

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    const branch = localStorage.getItem(BRANCH_KEY);
    if (branch) config.headers["X-Branch-Id"] = branch;
    // The browser must write the multipart boundary itself.
    if (config.data instanceof FormData) config.headers.delete("Content-Type");
    return config;
  },
  (error) => Promise.reject(error),
);

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    // Les réponses binaires (téléchargements de sauvegardes, export CSV des
    // journaux d'audit, etc.) ne doivent jamais passer par toCamelCase : un
    // Blob n'a aucune propriété énumérable propre, donc Object.fromEntries
    // le transformerait silencieusement en objet `{}` et casserait le
    // téléchargement du fichier.
    const isBinaryResponse =
      response.config?.responseType === "blob" ||
      response.config?.responseType === "arraybuffer" ||
      (typeof Blob !== "undefined" && response.data instanceof Blob) ||
      (typeof ArrayBuffer !== "undefined" && response.data instanceof ArrayBuffer);

    if (response.data && !isBinaryResponse) {
      response.data = toCamelCase(response.data);
    }
    return response;
  },
  (error) => {
    if (error.response?.data) {
      error.response.data = toCamelCase(error.response.data);
    }
    const isLoginRequest = error.config?.url?.includes("/Auth/");
    if (error.response?.status === 401 && !isLoginRequest) {
      localStorage.removeItem("authToken");
      localStorage.removeItem("isAuthenticated");
      window.location.href = "/auth/login";
    }
    return Promise.reject(error);
  },
);

export default axiosInstance;
