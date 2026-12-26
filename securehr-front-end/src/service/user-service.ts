// Service de gestion des utilisateurs - connecté au vrai backend (UserController.cs + AuthController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/User";

export type { UserRole } from "@/lib/access-control";
import type { UserRole } from "@/lib/access-control";
export type UserStatus = "actif" | "inactif";

// Forme exacte attendue/renvoyée par le backend (UserResponseDto), après conversion camelCase.
export interface UserInfo {
  username: string;
  firstName: string;
  lastName: string;
  fonction: string;
  email: string;
  userRole: UserRole;
  userStatus: UserStatus;
  branchId?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateUserInvitationInput {
  firstName: string;
  lastName: string;
  fonction: string;
  email: string;
  userRole: UserRole;
  userStatus?: UserStatus;
  /** Super admin only: an admin always invites into their own branch. */
  branchId?: number;
  message?: string;
}

/** The link is given to the admin too, for when the email could not leave. */
export interface InvitationResult {
  emailSent: boolean;
  inviteLink: string;
}

export interface PasswordResetResult {
  emailSent: boolean;
  temporaryPassword?: string | null;
}

interface ApiResponse<T> {
  success: boolean;
  message: string | null;
  data: T;
}

interface PagedResult<T> {
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  items: T[];
}

// GET /api/User (nécessite le rôle super_admin ou admin côté backend)
export const getUsers = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<UserInfo[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<UserInfo>>>(
    API_BASE,
    {
      params: {
        page: params?.page ?? 1,
        pageSize: params?.pageSize ?? 100,
        search: params?.search ?? "",
        filter: params?.filter ?? "",
      },
    },
  );
  return data.data.items;
};

// GET /api/User/{username}
export const getUserByUsername = async (username: string): Promise<UserInfo> => {
  const { data } = await axiosInstance.get<ApiResponse<UserInfo>>(
    `${API_BASE}/${username}`,
  );
  return data.data;
};

// POST /api/User/invite (nécessite le rôle super_admin ou admin côté backend)
// Crée une invitation (user_invitation) - l'utilisateur complète son inscription via /api/Auth/register
export const inviteUser = async (
  invitation: CreateUserInvitationInput,
): Promise<InvitationResult> => {
  const { data } = await axiosInstance.post<ApiResponse<InvitationResult>>(`${API_BASE}/invite`, invitation);
  return data.data;
};

// PUT /api/User/{username} (nécessite le rôle super_admin ou admin côté backend)
export const updateUser = async (
  username: string,
  updates: Partial<Pick<UserInfo, "fonction" | "userRole" | "userStatus">>,
): Promise<UserInfo> => {
  const { data } = await axiosInstance.put<ApiResponse<UserInfo>>(
    `${API_BASE}/${username}`,
    updates,
  );
  return data.data;
};

// PATCH /api/User/{username}/role (nécessite le rôle super_admin côté backend)
export const updateUserRole = async (username: string, role: UserRole): Promise<void> => {
  await axiosInstance.patch(`${API_BASE}/${username}/role`, { role });
};

// PATCH /api/User/{username}/status (nécessite le rôle super_admin ou admin côté backend)
export const updateUserStatus = async (username: string, status: UserStatus): Promise<void> => {
  await axiosInstance.patch(`${API_BASE}/${username}/status`, { status });
};

// POST /api/User/{username}/reset-password (nécessite le rôle super_admin ou admin côté backend)
export const resetUserPassword = async (username: string): Promise<PasswordResetResult> => {
  const { data } = await axiosInstance.post<ApiResponse<PasswordResetResult>>(`${API_BASE}/${username}/reset-password`);
  return data.data;
};

// DELETE /api/User/{username} (nécessite le rôle super_admin côté backend)
export const deleteUser = async (username: string): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${username}`);
};
