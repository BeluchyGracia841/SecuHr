// Service de gestion des adresses - connecté au vrai backend (AddressController.cs)
import axiosInstance from "@/api/axiosInstance";

const API_BASE = "/Address";

// Forme exacte attendue/renvoyée par le backend (AddressResponseDto), après conversion
// camelCase par axiosInstance.
export interface Address {
  addressCode: number;
  number?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  country: string;
  completeAddress?: string;
  category?: string;
  createdAt?: string;
  updatedAt?: string;
}

export type CreateAddressInput = Omit<
  Address,
  "addressCode" | "completeAddress" | "createdAt" | "updatedAt"
>;
export type UpdateAddressInput = Partial<CreateAddressInput>;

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

// GET /api/Address
export const getAddresses = async (params?: {
  page?: number;
  pageSize?: number;
  search?: string;
  filter?: string;
}): Promise<Address[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Address>>>(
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

// GET /api/Address/{id}
export const getAddressById = async (id: number): Promise<Address> => {
  const { data } = await axiosInstance.get<ApiResponse<Address>>(
    `${API_BASE}/${id}`,
  );
  return data.data;
};

// POST /api/Address (nécessite le rôle super_admin ou admin côté backend)
export const createAddress = async (
  address: CreateAddressInput,
): Promise<Address> => {
  const { data } = await axiosInstance.post<ApiResponse<Address>>(
    API_BASE,
    address,
  );
  return data.data;
};

// PUT /api/Address/{id} (nécessite le rôle super_admin ou admin côté backend)
export const updateAddress = async (
  id: number,
  address: UpdateAddressInput,
): Promise<Address> => {
  const { data } = await axiosInstance.put<ApiResponse<Address>>(
    `${API_BASE}/${id}`,
    { addressCode: id, ...address },
  );
  return data.data;
};

// DELETE /api/Address/{id} (nécessite le rôle super_admin côté backend)
export const deleteAddress = async (id: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${id}`);
};

// GET /api/Address/{id}/in-use
export const isAddressInUse = async (id: number): Promise<boolean> => {
  const { data } = await axiosInstance.get<ApiResponse<{ inUse: boolean }>>(
    `${API_BASE}/${id}/in-use`,
  );
  return data.data.inUse;
};
