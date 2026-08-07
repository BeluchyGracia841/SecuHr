// src/service/workstation-service.ts
import axiosInstance from "../api/axiosInstance"

export interface WorkStation {
  id: number
  code: string
  name: string
  contactName: string
  contactTitle: string
  contactPhone: string
  contactEmail: string
  city: string
  state: string
  country: string
  openDate: string
  closeDate: string | null
  status: "Actif" | "Inactif"
}

// Mock data for testing
const MOCK_WORKSTATIONS: WorkStation[] = [
  {
    id: 1,
    code: "HQ0001",
    name: "Siège Social - Principal",
    contactName: "Marie Leclerc",
    contactTitle: "Gestionnaire",
    contactPhone: "509 4676-1234",
    contactEmail: "marie@company.com",
    city: "Port-au-Prince",
    state: "QC",
    country: "Haiti",
    openDate: "2020-01-15",
    closeDate: null,
    status: "Actif",
  },
  {
    id: 2,
    code: "NOR0001",
    name: "Bureau Sud - Haiti",
    contactName: "Pierre Tremblay",
    contactTitle: "Superviseur",
    contactPhone: "509 3418-555",
    contactEmail: "pierre@company.com",
    city: "Les Cayes",
    state: "QC",
    country: "Haiti",
    openDate: "2019-06-20",
    closeDate: null,
    status: "Actif",
  },
  {
    id: 3,
    code: "CLI0001",
    name: "Client ABC - Haiti",
    contactName: "Sophie Gagnon",
    contactTitle: "Coordinatrice",
    contactPhone: "509 4676-1234",
    contactEmail: "sophie@company.com",
    city: "Cap-Haïtien",
    state: "QC",
    country: "Haiti",
    openDate: "2021-03-10",
    closeDate: null,
    status: "Actif",
  },
  {
    id: 4,
    code: "EST0001",
    name: "Bureau Est - Haiti",
    contactName: "Jean Martin",
    contactTitle: "Directeur",
    contactPhone: "509 4676-1234",
    contactEmail: "jean@company.com",
    city: "Jacmel",
    state: "QC",
    country: "Haiti",
    openDate: "2022-01-01",
    closeDate: null,
    status: "Actif",
  },
  {
    id: 5,
    code: "OLD0001",
    name: "Ancien Bureau - Fermé",
    contactName: "N/A",
    contactTitle: "N/A",
    contactPhone: "N/A",
    contactEmail: "N/A",
    city: "Toronto",
    state: "ON",
    country: "Haiti",
    openDate: "2015-03-01",
    closeDate: "2020-12-31",
    status: "Inactif",
  },
]

// Toggle for using mock data (set to false when API is ready)
const USE_MOCK_DATA = true

// GET ALL
export const getWorkStations = async (): Promise<WorkStation[]> => {
  if (USE_MOCK_DATA) {
    return MOCK_WORKSTATIONS
  }
  const res = await axiosInstance.get("/workstations")
  return res.data
}

// GET ONE
export const getWorkStationById = async (id: number): Promise<WorkStation> => {
  if (USE_MOCK_DATA) {
    const station = MOCK_WORKSTATIONS.find((w) => w.id === id)
    if (!station) throw new Error("Poste de travail non trouvé")
    return station
  }
  const res = await axiosInstance.get(`/workstations/${id}`)
  return res.data
}

// CREATE
export const createWorkStation = async (data: Omit<WorkStation, "id">): Promise<WorkStation> => {
  if (USE_MOCK_DATA) {
    const newStation: WorkStation = {
      ...data,
      id: Math.max(...MOCK_WORKSTATIONS.map((w) => w.id)) + 1,
    }
    return newStation
  }
  const res = await axiosInstance.post("/workstations", data)
  return res.data
}

// UPDATE
export const updateWorkStation = async (id: number, data: Partial<WorkStation>): Promise<WorkStation> => {
  if (USE_MOCK_DATA) {
    const station = MOCK_WORKSTATIONS.find((w) => w.id === id)
    if (!station) throw new Error("Poste de travail non trouvé")
    return { ...station, ...data }
  }
  const res = await axiosInstance.put(`/workstations/${id}`, data)
  return res.data
}

// DELETE
export const deleteWorkStation = async (id: number): Promise<void> => {
  if (USE_MOCK_DATA) {
    const index = MOCK_WORKSTATIONS.findIndex((w) => w.id === id)
    if (index === -1) throw new Error("Poste de travail non trouvé")
    return
  }
  await axiosInstance.delete(`/workstations/${id}`)
}

// SEARCH WITH CRITERIA
export interface WorkStationSearchCriteria {
  field: string
  operator: string
  value: string
}

export const searchWorkStations = async (
  criteria1: WorkStationSearchCriteria,
  criteria2: WorkStationSearchCriteria,
  logicalOperator: "and" | "or"
): Promise<WorkStation[]> => {
  const stations = await getWorkStations()

  const applyFilter = (station: WorkStation, criteria: WorkStationSearchCriteria): boolean => {
    const value = station[criteria.field as keyof WorkStation]?.toString().toLowerCase() || ""
    const searchValue = criteria.value.toLowerCase()

    switch (criteria.operator) {
      case "contains":
        return value.includes(searchValue)
      case "equals":
        return value === searchValue
      case "before":
        return new Date(value) < new Date(criteria.value)
      case "after":
        return new Date(value) > new Date(criteria.value)
      default:
        return true
    }
  }

  return stations.filter((station) => {
    const filter1 = applyFilter(station, criteria1)
    const filter2 = applyFilter(station, criteria2)

    if (logicalOperator === "and") {
      return filter1 && filter2
    } else {
      return filter1 || filter2
    }
  })
}