import axiosInstance from "@/api/axiosInstance";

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

    const { user, token } = data.data;
    localStorage.setItem("authToken", token);
    localStorage.setItem("isAuthenticated", "true");
    localStorage.setItem("userEmail", user.email);
    localStorage.setItem("currentUser", JSON.stringify(user));

    return user;
  },

  // POST /api/Auth/forgot-password
  forgotPassword: async (email: string): Promise<string> => {
    const { data } = await axiosInstance.post<
      ApiResponse<{ resetCode: string }>
    >("/Auth/forgot-password", { email });
    return data.data.resetCode;
  },

  // POST /api/Auth/reset-password
  resetPassword: async (
    email: string,
    code: string,
    newPassword: string,
  ): Promise<boolean> => {
    const { data } = await axiosInstance.post<ApiResponse<boolean>>(
      "/Auth/reset-password",
      {
        email,
        code,
        newPassword,
      },
    );
    return data.success;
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
