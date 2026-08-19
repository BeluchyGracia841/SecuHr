// Service de communication (messages internes / annonces) - connecté au vrai
// backend (CommunicationController.cs, route /api/Communication).
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Communication";

export interface Message {
  id: number;
  senderUsername: string;
  senderName: string;
  recipientUsername: string;
  recipientName: string;
  subject: string;
  body: string;
  isRead: boolean;
  readAt?: string;
  createdAt: string;
}

export interface CreateMessageInput {
  recipientUsername: string;
  subject: string;
  body: string;
}

export interface Announcement {
  id: number;
  title: string;
  body: string;
  authorUsername: string;
  authorName: string;
  branchId?: number;
  branchName?: string;
  isActive: boolean;
  publishedAt?: string;
  createdAt: string;
}

export interface CreateAnnouncementInput {
  title: string;
  body: string;
  branchId?: number;
}

export type UpdateAnnouncementInput = Partial<CreateAnnouncementInput> & {
  isActive?: boolean;
};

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

// ---------- Messages ----------

export const getInbox = async (params?: { page?: number; pageSize?: number }): Promise<Message[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Message>>>(`${API_BASE}/messages/inbox`, {
    params: { page: params?.page ?? 1, pageSize: params?.pageSize ?? 50 },
  });
  return data.data.items;
};

export const getSentMessages = async (params?: { page?: number; pageSize?: number }): Promise<Message[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Message>>>(`${API_BASE}/messages/sent`, {
    params: { page: params?.page ?? 1, pageSize: params?.pageSize ?? 50 },
  });
  return data.data.items;
};

export const getUnreadMessageCount = async (): Promise<number> => {
  const { data } = await axiosInstance.get<ApiResponse<{ count: number }>>(`${API_BASE}/messages/unread-count`);
  return data.data.count;
};

export const getMessageById = async (id: number): Promise<Message> => {
  const { data } = await axiosInstance.get<ApiResponse<Message>>(`${API_BASE}/messages/${id}`);
  return data.data;
};

export const sendMessage = async (input: CreateMessageInput): Promise<Message> => {
  const { data } = await axiosInstance.post<ApiResponse<Message>>(`${API_BASE}/messages`, input);
  return data.data;
};

export const deleteMessage = async (id: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/messages/${id}`);
};

// ---------- Annonces ----------

export const getAnnouncements = async (params?: {
  page?: number;
  pageSize?: number;
  branchId?: number;
  activeOnly?: boolean;
}): Promise<Announcement[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Announcement>>>(`${API_BASE}/announcements`, {
    params: {
      page: params?.page ?? 1,
      pageSize: params?.pageSize ?? 50,
      branchId: params?.branchId,
      activeOnly: params?.activeOnly ?? true,
    },
  });
  return data.data.items;
};

export const createAnnouncement = async (input: CreateAnnouncementInput): Promise<Announcement> => {
  const { data } = await axiosInstance.post<ApiResponse<Announcement>>(`${API_BASE}/announcements`, input);
  return data.data;
};

export const updateAnnouncement = async (id: number, input: UpdateAnnouncementInput): Promise<Announcement> => {
  const { data } = await axiosInstance.put<ApiResponse<Announcement>>(`${API_BASE}/announcements/${id}`, input);
  return data.data;
};

export const deleteAnnouncement = async (id: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/announcements/${id}`);
};
