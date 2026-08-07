// src/services/department-service.ts
import axios from "axios"

// Define the type structure based on your table
export interface Department {
  dept_code?: number        // Primary key (auto-incremented by DB)
  dept_name: string         // Department name
  dept_descrip: string      // Department description (main mission)
  dept_status: "Actif" | "Fermé"  // Status (default: Actif)
  dept_lead?: string        // Employee leading the department (optional)
}

// Base API URL (change according to your backend)
const API_URL = "http://localhost:5000/api/departments"

// Get all departments
export const getDepartments = async (): Promise<Department[]> => {
  const response = await axios.get(API_URL)
  return response.data
}

// Get one department by code
export const getDepartmentById = async (dept_code: number): Promise<Department> => {
  const response = await axios.get(`${API_URL}/${dept_code}`)
  return response.data
}

// Add a new department
export const addDepartment = async (department: Department): Promise<Department> => {
  const response = await axios.post(API_URL, department)
  return response.data
}

// Update an existing department
export const updateDepartment = async (dept_code: number, department: Department): Promise<Department> => {
  const response = await axios.put(`${API_URL}/${dept_code}`, department)
  return response.data
}

// Delete a department (optional if business allows)
export const deleteDepartment = async (dept_code: number): Promise<void> => {
  await axios.delete(`${API_URL}/${dept_code}`)
}
