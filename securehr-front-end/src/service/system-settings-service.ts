// Service d'administration système (Paramètres Système) - connecté au vrai
// backend (SystemSettingsController.cs, route /api/admin/system-settings).
import axiosInstance from "../api/axiosInstance"

interface ApiResponse<T> {
  success: boolean
  message: string | null
  data: T
}

// System Settings Types
export interface SystemHealth {
  status: "healthy" | "warning" | "critical"
  diskUsage: number
  memoryUsage: number
  databaseSize: string
  lastBackup: string
  activeConnections: number
}

export interface SystemConfig {
  id: number
  organizationName: string
  systemLanguage: "fr" | "en"
  timezone: string
  dateFormat: string
  currencySymbol: string
  autoBackupEnabled: boolean
  autoBackupInterval: number // in days
  sessionTimeout: number // in minutes
  maxLoginAttempts: number
  passwordPolicy: {
    minLength: number
    requireUppercase: boolean
    requireNumbers: boolean
    requireSpecialChars: boolean
    expiryDays: number
  }
  maintenanceMode: boolean
  maintenanceMessage: string
  version: string
  lastUpdated: string
}

export interface APIKey {
  id: number
  name: string
  key: string
  secret?: string
  description: string
  isActive: boolean
  lastUsed?: string
  createdAt: string
  expiresAt?: string
}

export interface BackupRecord {
  id: number
  name: string
  type: "manual" | "automatic"
  size: string
  createdAt: string
  createdBy: string
  status: "pending" | "completed" | "failed"
  notes: string
}

export interface AuditLog {
  id: number
  action: string
  performedBy: string
  timestamp: string
  details: string
  status: "success" | "failed"
  ipAddress: string
  category: "settings" | "user" | "data" | "security" | "system" | "access"
}

export interface MaintenanceTask {
  id: number
  name: string
  description: string
  status: "pending" | "running" | "completed" | "failed"
  progress: number
  scheduledAt?: string
  startedAt?: string
  completedAt?: string
}

// API Calls
class SystemSettingsService {
  // System Configuration
  async getSystemConfig(): Promise<SystemConfig> {
    const { data } = await axiosInstance.get<ApiResponse<SystemConfig>>("/admin/system-settings/config")
    return data.data
  }

  async updateSystemConfig(config: Partial<SystemConfig>): Promise<SystemConfig> {
    const { data } = await axiosInstance.put<ApiResponse<SystemConfig>>("/admin/system-settings/config", config)
    return data.data
  }

  // API Keys Management
  async getAPIKeys(): Promise<APIKey[]> {
    const { data } = await axiosInstance.get<ApiResponse<APIKey[]>>("/admin/system-settings/api-keys")
    return data.data
  }

  async createAPIKey(name: string, description: string): Promise<APIKey> {
    const { data } = await axiosInstance.post<ApiResponse<APIKey>>("/admin/system-settings/api-keys", { name, description })
    return data.data
  }

  async revokeAPIKey(keyId: number): Promise<void> {
    await axiosInstance.delete(`/admin/system-settings/api-keys/${keyId}`)
  }

  async updateAPIKey(keyId: number, updates: Partial<APIKey>): Promise<APIKey> {
    const { data } = await axiosInstance.put<ApiResponse<APIKey>>(`/admin/system-settings/api-keys/${keyId}`, updates)
    return data.data
  }

  // Backup & Restore
  async getBackups(): Promise<BackupRecord[]> {
    const { data } = await axiosInstance.get<ApiResponse<BackupRecord[]>>("/admin/system-settings/backups")
    return data.data
  }

  async createBackup(name: string, notes?: string): Promise<BackupRecord> {
    const { data } = await axiosInstance.post<ApiResponse<BackupRecord>>("/admin/system-settings/backups", { name, notes })
    return data.data
  }

  async restoreBackup(backupId: number): Promise<void> {
    await axiosInstance.post(`/admin/system-settings/backups/${backupId}/restore`)
  }

  async deleteBackup(backupId: number): Promise<void> {
    await axiosInstance.delete(`/admin/system-settings/backups/${backupId}`)
  }

  async downloadBackup(backupId: number): Promise<Blob> {
    const { data } = await axiosInstance.get(`/admin/system-settings/backups/${backupId}/download`, {
      responseType: "blob",
    })
    return data
  }

  // Audit Logs
  async getAuditLogs(filters?: { category?: string; limit?: number; offset?: number }): Promise<AuditLog[]> {
    const { data } = await axiosInstance.get<ApiResponse<AuditLog[]>>("/admin/system-settings/audit-logs", { params: filters })
    return data.data
  }

  async exportAuditLogs(): Promise<Blob> {
    const { data } = await axiosInstance.get("/admin/system-settings/audit-logs/export", {
      responseType: "blob",
    })
    return data
  }

  // Maintenance Tasks
  async getMaintenanceTasks(): Promise<MaintenanceTask[]> {
    const { data } = await axiosInstance.get<ApiResponse<MaintenanceTask[]>>("/admin/system-settings/maintenance/tasks")
    return data.data
  }

  async scheduleMaintenance(name: string, scheduledAt: string): Promise<MaintenanceTask> {
    const { data } = await axiosInstance.post<ApiResponse<MaintenanceTask>>("/admin/system-settings/maintenance/schedule", { name, scheduledAt })
    return data.data
  }

  async runMaintenanceTask(taskId: number): Promise<MaintenanceTask> {
    const { data } = await axiosInstance.post<ApiResponse<MaintenanceTask>>(`/admin/system-settings/maintenance/tasks/${taskId}/run`)
    return data.data
  }

  async getMaintainanceStatus(taskId: number): Promise<MaintenanceTask> {
    const { data } = await axiosInstance.get<ApiResponse<MaintenanceTask>>(`/admin/system-settings/maintenance/tasks/${taskId}`)
    return data.data
  }

  // System Health Check
  async getSystemHealth(): Promise<SystemHealth> {
    const { data } = await axiosInstance.get<ApiResponse<SystemHealth>>("/admin/system-settings/health")
    return data.data
  }
}

export const systemSettingsService = new SystemSettingsService()
