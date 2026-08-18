// Service de gestion des médecins de famille - connecté au vrai backend
// (EmployeeController.cs, sous-ressource "doctors" - le backend ne modélise
// pas un annuaire de médecins indépendant : chaque médecin de famille est
// rattaché à UN employé (EmployeeDoctorInfo.EmpCode), pas à plusieurs patients).
import axiosInstance from "../api/axiosInstance"

const API_BASE = "/Employee/doctors"

// Forme exacte renvoyée par le backend (EmployeeDoctorResponseDto), après conversion camelCase.
export interface Doctor {
  docCode: number
  empCode: string
  docName: string
  docPhone: string
  addressCode?: number
  address?: {
    addressCode: number
    completeAddress: string
    city: string
    country: string
  }
}

export interface CreateDoctorInput {
  empCode: string
  docName: string
  docPhone: string
  addressCode?: number
}

interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T
}

interface PagedResult<T> {
  page: number
  pageSize: number
  totalCount: number
  totalPages: number
  items: T[]
}

// GET /api/Employee/doctors
export const getDoctors = async (search?: string): Promise<Doctor[]> => {
  const { data } = await axiosInstance.get<ApiResponse<PagedResult<Doctor>>>(API_BASE, {
    params: { page: 1, pageSize: 100, search: search ?? "" },
  })
  return data.data.items
}

// GET /api/Employee/doctors/{docCode}
export const getDoctorById = async (docCode: number): Promise<Doctor> => {
  const { data } = await axiosInstance.get<ApiResponse<Doctor>>(`${API_BASE}/${docCode}`)
  return data.data
}

// POST /api/Employee/{empCode}/doctor
export const createDoctor = async (doctor: CreateDoctorInput): Promise<void> => {
  await axiosInstance.post(`/Employee/${doctor.empCode}/doctor`, {
    docName: doctor.docName,
    docPhone: doctor.docPhone,
    addressCode: doctor.addressCode,
  })
}

// PUT /api/Employee/doctors/{docCode}
export const updateDoctor = async (docCode: number, doctor: Omit<CreateDoctorInput, "empCode">): Promise<Doctor> => {
  const { data } = await axiosInstance.put<ApiResponse<Doctor>>(`${API_BASE}/${docCode}`, {
    docName: doctor.docName,
    docPhone: doctor.docPhone,
    addressCode: doctor.addressCode,
  })
  return data.data
}

// DELETE /api/Employee/doctors/{docCode}
export const deleteDoctor = async (docCode: number): Promise<void> => {
  await axiosInstance.delete(`${API_BASE}/${docCode}`)
}
