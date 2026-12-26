import axiosInstance, { BRANCH_KEY } from "@/api/axiosInstance";

// Forme exacte renvoyée par le backend (UserResponseDto - SecuHR.Core/DTos/Responses)
export interface AuthUser {
  username: string;
  firstName: string;
  lastName: string;
  fonction: string;
  email: string;
  userRole: string;
  userStatus: string;
  branchId: number | null;
  createdAt: string;
  updatedAt: string;
}

interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
  errors: unknown;
  timestamp: string;
}

interface LoginResponseData {
  user: AuthUser;
  token: string;
}

const openSession = ({ user, token }: LoginResponseData): AuthUser => {
  localStorage.setItem("authToken", token);
  localStorage.setItem("isAuthenticated", "true");
  localStorage.setItem("userEmail", user.email);
  localStorage.setItem("currentUser", JSON.stringify(user));
  // The branch another account was looking at does not carry over.
  localStorage.removeItem(BRANCH_KEY);
  return user;
};

export const authService = {
  // POST /api/Auth/login
  login: async (username: string, password: string): Promise<AuthUser> => {
    const { data } = await axiosInstance.post<ApiResponse<LoginResponseData>>(
      "/Auth/login",
      {
        username,
        password,
      },
    );

    return openSession(data.data);
  },

  // POST /api/Auth/forgot-password : le code part par email, jamais dans la réponse.
  forgotPassword: async (email: string): Promise<void> => {
    await axiosInstance.post("/Auth/forgot-password", { email });
  },

  // POST /api/Auth/verify-code : le code reçu par email ouvre la session.
  loginWithCode: async (email: string, code: string): Promise<AuthUser> => {
    const { data } = await axiosInstance.post<ApiResponse<LoginResponseData>>(
      "/Auth/verify-code",
      { email, code },
    );
    return openSession(data.data);
  },

  // POST /api/Auth/reset-password
  resetPassword: async (email: string, code: string, newPassword: string): Promise<void> => {
    await axiosInstance.post("/Auth/reset-password", {
      email,
      resetCode: code,
      newPassword,
      confirmPassword: newPassword,
    });
  },

  // GET /api/User/invitation/{code}/validate
  checkInvitation: async (code: number, token: string): Promise<boolean> => {
    if (!code || !token) return false;
    const { data } = await axiosInstance.get<ApiResponse<boolean>>(
      `/User/invitation/${code}/validate`,
      { params: { token } },
    );
    return data.data;
  },

  // POST /api/Auth/register
  register: async (code: number, token: string, username: string, password: string): Promise<void> => {
    await axiosInstance.post("/Auth/register", { username, passcode: password, codeInvint: code, token });
  },

  // POST /api/Auth/logout
  logout: async () => {
    try {
      await axiosInstance.post("/Auth/logout");
    } finally {
      localStorage.removeItem("authToken");
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("currentUser");
      localStorage.removeItem(BRANCH_KEY);
    }
  },

  getCurrentUser: (): AuthUser | null => {
    if (typeof window === "undefined") return null;
    const raw = localStorage.getItem("currentUser");
    return raw ? (JSON.parse(raw) as AuthUser) : null;
  },

  isAuthenticated: (): boolean => {
    if (typeof window === "undefined") return false;
    return (
      localStorage.getItem("isAuthenticated") === "true" &&
      !!localStorage.getItem("authToken")
    );
  },
};
