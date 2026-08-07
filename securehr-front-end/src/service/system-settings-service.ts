import axiosInstance from "../api/axiosInstance"

// System Settings Types
export interface SystemConfig {
  id: string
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
  id: string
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
  id: string
  name: string
  type: "manual" | "automatic"
  size: string
  createdAt: string
  createdBy: string
  status: "pending" | "completed" | "failed"
  notes: string
}

export interface AuditLog {
  id: string
  action: string
  performedBy: string
  timestamp: string
  details: string
  status: "success" | "failed"
  ipAddress: string
  category: "settings" | "user" | "data" | "security" | "system"
}

export interface MaintenanceTask {
  id: string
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
    const { data } = await axiosInstance.get("/admin/system-settings/config")
    return data
  }

  async updateSystemConfig(config: Partial<SystemConfig>): Promise<SystemConfig> {
    const { data } = await axiosInstance.put("/admin/system-settings/config", config)
    return data
  }

  // API Keys Management
  async getAPIKeys(): Promise<APIKey[]> {
    const { data } = await axiosInstance.get("/admin/system-settings/api-keys")
    return data
  }

  async createAPIKey(name: string, description: string): Promise<APIKey> {
    const { data } = await axiosInstance.post("/admin/system-settings/api-keys", { name, description })
    return data
  }

  async revokeAPIKey(keyId: string): Promise<void> {
    await axiosInstance.delete(`/admin/system-settings/api-keys/${keyId}`)
  }

  async updateAPIKey(keyId: string, updates: Partial<APIKey>): Promise<APIKey> {
    const { data } = await axiosInstance.put(`/admin/system-settings/api-keys/${keyId}`, updates)
    return data
  }

  // Backup & Restore
  async getBackups(): Promise<BackupRecord[]> {
    const { data } = await axiosInstance.get("/admin/system-settings/backups")
    return data
  }

  async createBackup(name: string, notes?: string): Promise<BackupRecord> {
    const { data } = await axiosInstance.post("/admin/system-settings/backups", { name, notes })
    return data
  }

  async restoreBackup(backupId: string): Promise<void> {
    await axiosInstance.post(`/admin/system-settings/backups/${backupId}/restore`)
  }

  async deleteBackup(backupId: string): Promise<void> {
    await axiosInstance.delete(`/admin/system-settings/backups/${backupId}`)
  }

  async downloadBackup(backupId: string): Promise<Blob> {
    const { data } = await axiosInstance.get(`/admin/system-settings/backups/${backupId}/download`, {
      responseType: "blob",
    })
    return data
  }

  // Audit Logs
  async getAuditLogs(filters?: { category?: string; limit?: number; offset?: number }): Promise<AuditLog[]> {
    const { data } = await axiosInstance.get("/admin/system-settings/audit-logs", { params: filters })
    return data
  }

  async exportAuditLogs(): Promise<Blob> {
    const { data } = await axiosInstance.get("/admin/system-settings/audit-logs/export", {
      responseType: "blob",
    })
    return data
  }

  // Maintenance Tasks
  async getMaintenanceTasks(): Promise<MaintenanceTask[]> {
    const { data } = await axiosInstance.get("/admin/system-settings/maintenance/tasks")
    return data
  }

  async scheduleMaintenance(name: string, scheduledAt: string): Promise<MaintenanceTask> {
    const { data } = await axiosInstance.post("/admin/system-settings/maintenance/schedule", { name, scheduledAt })
    return data
  }

  async runMaintenanceTask(taskId: string): Promise<MaintenanceTask> {
    const { data } = await axiosInstance.post(`/admin/system-settings/maintenance/tasks/${taskId}/run`)
    return data
  }

  async getMaintainanceStatus(taskId: string): Promise<MaintenanceTask> {
    const { data } = await axiosInstance.get(`/admin/system-settings/maintenance/tasks/${taskId}`)
    return data
  }

  // System Health Check
  async getSystemHealth(): Promise<{
    status: "healthy" | "warning" | "critical"
    diskUsage: number
    memoryUsage: number
    databaseSize: string
    lastBackup: string
    activeConnections: number
  }> {
    const { data } = await axiosInstance.get("/admin/system-settings/health")
    return data
  }
}

export const systemSettingsService = new SystemSettingsService()
