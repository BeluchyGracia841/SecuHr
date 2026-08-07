// src/services/user-service.ts
import axios from "axios";

const API_BASE_URL = "http://localhost:5000/api/users"; // adjust to match your backend route

// ----------------------------
// 🧱 Data Models
// ----------------------------

export type UserRole = "super_admin" | "admin" | "user";
export type UserStatus = "actif" | "inactif";

export interface UserInvitation {
  code_Inv?: number;
  first_name: string;
  last_name: string;
  fonction: string;
  email: string;
  user_role: UserRole;
  user_status: UserStatus;
}

export interface UserAccount {
  username: string;
  passcode: string;
  code_Inv: number;
}

// Response structure for a registered user
export interface UserInfo extends UserInvitation {
  username: string;
}

// ----------------------------
// 🚀 API Calls
// ----------------------------

// 1️⃣ Create a user invitation
export const createUserInvitation = async (data: UserInvitation) => {
  const response = await axios.post(`${API_BASE_URL}/invitations`, data);
  return response.data;
};

// 2️⃣ Send the invitation email (after creating the invitation)
export const sendInvitationEmail = async (email: string, message?: string) => {
  const response = await axios.post(`${API_BASE_URL}/invitations/send`, {
    email,
    message,
  });
  return response.data;
};

// 3️⃣ Complete user registration (step 3 – Fig. 12)
export const completeUserRegistration = async (account: UserAccount) => {
  const response = await axios.post(`${API_BASE_URL}/register`, account);
  return response.data;
};

// 4️⃣ Get all users (step – Fig. 13)
export const getUsers = async (): Promise<UserInfo[]> => {
  const response = await axios.get(`${API_BASE_URL}`);
  return response.data;
};

// 5️⃣ Search users by name, email, role, or status
export const searchUsers = async (query: string): Promise<UserInfo[]> => {
  const response = await axios.get(`${API_BASE_URL}/search`, {
    params: { q: query },
  });
  return response.data;
};

// 6️⃣ Modify an existing user (Fig. 14)
export const updateUser = async (
  username: string,
  updates: Partial<UserInfo>
) => {
  const response = await axios.put(`${API_BASE_URL}/${username}`, updates);
  return response.data;
};

// 7️⃣ Reset user password (Fig. 15)
export const resetUserPassword = async (username: string) => {
  const response = await axios.post(`${API_BASE_URL}/${username}/reset-password`);
  return response.data;
};

// 8️⃣ Save a new password after reset (from reset link)
export const saveNewPassword = async (
  username: string,
  newPassword: string
) => {
  const response = await axios.post(`${API_BASE_URL}/${username}/new-password`, {
    password: newPassword,
  });
  return response.data;
};

// 9️⃣ Delete user invitation (when canceled)
export const deleteUserInvitation = async (code_Inv: number) => {
  await axios.delete(`${API_BASE_URL}/invitations/${code_Inv}`);
};
