import  axiosInstance  from "../api/axiosInstance"

export interface Doctor {
  id: string
  name: string
  specialty: string
  phone: string
  email: string
  address: string
  patients: string[]
}

// Mock data for testing
const MOCK_DOCTORS: Doctor[] = [
  {
    id: "1",
    name: "Dr. Sophie Laurent",
    specialty: "Médecine familiale",
    phone: "+509 37678987",
    email: "sophie@clinic.ca",
    address: "Montréal",
    patients: ["Jean Dupont", "Marie Martin"],
  },
  {
    id: "2",
    name: "Dr. Pierre Leblanc",
    specialty: "Médecine générale",
    phone: "+509 38789009",
    email: "pierre@clinic.ca",
    address: "Québec",
    patients: ["Luc Martin"],
  },
  {
    id: "3",
    name: "Dr. Marie Tremblay",
    specialty: "Pédiatrie",
    phone: "+509 39890123",
    email: "marie@clinic.ca",
    address: "Laval",
    patients: ["Emma Dubois", "Lucas Gagnon", "Charlie Morin"],
  },
  {
    id: "4",
    name: "Dr. Jean Côté",
    specialty: "Cardiologie",
    phone: "+509 40901234",
    email: "jean@clinic.ca",
    address: "Montréal",
    patients: ["Paul Girard"],
  },
]

// Toggle for using mock data (set to true for testing)
const USE_MOCK_DATA = true

// GET ALL
export const getDoctors = async (): Promise<Doctor[]> => {
  if (USE_MOCK_DATA) {
    return MOCK_DOCTORS
  }
  const res = await axiosInstance.get("/doctors")
  return res.data
}

// GET ONE
export const getDoctorById = async (id: string): Promise<Doctor> => {
  if (USE_MOCK_DATA) {
    const doctor = MOCK_DOCTORS.find((d) => d.id === id)
    if (!doctor) throw new Error("Médecin non trouvé")
    return doctor
  }
  const res = await axiosInstance.get(`/doctors/${id}`)
  return res.data
}

// CREATE
export const createDoctor = async (doctor: Omit<Doctor, "id">): Promise<Doctor> => {
  if (USE_MOCK_DATA) {
    const newDoctor: Doctor = {
      ...doctor,
      id: String(Date.now()),
    }
    MOCK_DOCTORS.push(newDoctor)
    return newDoctor
  }
  const res = await axiosInstance.post("/doctors", doctor)
  return res.data
}

// UPDATE
export const updateDoctor = async (id: string, doctor: Partial<Doctor>): Promise<Doctor> => {
  if (USE_MOCK_DATA) {
    const index = MOCK_DOCTORS.findIndex((d) => d.id === id)
    if (index === -1) throw new Error("Médecin non trouvé")
    MOCK_DOCTORS[index] = { ...MOCK_DOCTORS[index], ...doctor }
    return MOCK_DOCTORS[index]
  }
  const res = await axiosInstance.put(`/doctors/${id}`, doctor)
  return res.data
}

// DELETE
export const deleteDoctor = async (id: string): Promise<void> => {
  if (USE_MOCK_DATA) {
    const index = MOCK_DOCTORS.findIndex((d) => d.id === id)
    if (index === -1) throw new Error("Médecin non trouvé")
    MOCK_DOCTORS.splice(index, 1)
    return
  }
  const res = await axiosInstance.delete(`/doctors/${id}`)
  return res.data
}