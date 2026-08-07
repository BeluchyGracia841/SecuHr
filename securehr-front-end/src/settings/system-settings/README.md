# System Settings Management - Super Admin Module

## Overview

The System Settings Management module is a comprehensive admin interface designed exclusively for super administrators of the SecureHR system. This module provides complete control over system-wide configurations, security settings, backups, API management, and system monitoring.

## Features

### 1. **Configuration Générale (General Configuration)**
- **Organization Name**: Configure the organization's name
- **System Language**: Set system-wide language (French/English)
- **Timezone**: Configure server timezone for accurate time operations
- **Date Format**: Choose preferred date format (DD/MM/YYYY, MM/DD/YYYY, YYYY-MM-DD)
- **Currency Symbol**: Set the currency used system-wide
- **Session Management**: Configure session timeout and max login attempts
- **Password Policy**: Define password complexity requirements:
  - Minimum length
  - Require uppercase characters
  - Require numbers
  - Require special characters
  - Password expiration period
- **Automatic Backups**: Enable/disable and configure backup intervals
- **Maintenance Mode**: Temporarily disable user access for system maintenance

### 2. **Clés API (API Keys Management)**
- Create and manage API keys for external integrations
- View key usage history (last used timestamp)
- Visibility toggle to show/hide sensitive key data
- Easy copy-to-clipboard functionality
- Revoke compromised or unused keys
- Expiration tracking for security compliance
- Associate descriptions with each key for documentation

### 3. **Sauvegarde et Restauration (Backup & Restore)**
- Create manual backups with custom naming and notes
- View backup history with:
  - Backup type (automatic/manual)
  - File size
  - Creation date and creator
  - Backup status (pending, completed, failed)
- Download backups for off-site storage
- Restore from any completed backup
- Delete old or unnecessary backups
- Track automatic backup status

### 4. **Journaux d'Audit (Audit Logs)**
- Comprehensive logging of all system actions
- Real-time search and filtering:
  - Search by action, user, or details
  - Filter by category (settings, user, data, security, system)
  - Filter by status (success/failed)
- View detailed information:
  - Timestamp of each action
  - User who performed the action
  - Action details and category
  - IP address of the requester
  - Success/failure status
- Export audit logs to CSV for compliance reporting
- Useful for security audits and troubleshooting

### 5. **Maintenance Système (System Maintenance)**
- Schedule and execute maintenance tasks:
  - Cache cleanup to free up space
  - Database optimization to improve performance
  - Old log deletion for storage management
  - Data integrity verification
  - Pending data synchronization
- Monitor task progress in real-time
- View task execution history
- Auto-refresh to track running tasks

### 6. **Santé du Système (System Health)**
- Real-time system monitoring dashboard:
  - Disk usage percentage and status
  - Memory usage percentage and status
  - Database size tracking
  - Active user connections count
  - Last backup timestamp
- Visual progress indicators with color coding:
  - Green: Optimal (< 75%)
  - Yellow: Warning (75-89%)
  - Red: Critical (≥ 90%)
- System health status:
  - Overall system status badge
  - Individual health indicators:
    - Query performance
    - Database integrity
    - SSL/TLS certificates
    - Authentication system
    - Automatic backups
- Auto-refresh every 30 seconds for continuous monitoring

## Access Control

### Super Admin Only
- Only users with the `super_admin` role can access these features
- Access is enforced at both route and component levels
- All system settings changes are logged with admin details

### Menu Integration
- System Settings menu appears in the header for super admins only
- Quick access menu with 7 main categories
- Dashboard provides overview of all settings areas

## Technical Structure

### Directory Structure
```
src/settings/system-settings/
├── list/
│   └── page.tsx                 # Main dashboard
├── system-config/
│   └── page.tsx                 # General configuration
├── api-keys/
│   └── page.tsx                 # API keys management
├── backup-restore/
│   └── page.tsx                 # Backup & restore interface
├── audit-logs/
│   └── page.tsx                 # Audit logs viewer
├── maintenance/
│   └── page.tsx                 # Maintenance tasks
└── health/
    └── page.tsx                 # System health monitoring
```

### Service Layer
**File**: `src/service/system-settings-service.ts`

Provides API integration with backend endpoints:
- `GET/PUT /admin/system-settings/config` - Configuration management
- `GET/POST/DELETE /admin/system-settings/api-keys` - API key management
- `GET/POST/DELETE /admin/system-settings/backups` - Backup operations
- `GET /admin/system-settings/audit-logs` - Audit log retrieval
- `GET/POST /admin/system-settings/maintenance/tasks` - Maintenance management
- `GET /admin/system-settings/health` - System health metrics

### Routes
All routes are registered in `src/App.tsx`:
```tsx
<Route path="/settings/system-settings/list" element={<SystemSettingsListPage />} />
<Route path="/settings/system-settings/system-config" element={<SystemConfigPage />} />
<Route path="/settings/system-settings/api-keys" element={<APIKeysPage />} />
<Route path="/settings/system-settings/backup-restore" element={<BackupRestorePage />} />
<Route path="/settings/system-settings/audit-logs" element={<AuditLogsPage />} />
<Route path="/settings/system-settings/maintenance" element={<MaintenancePage />} />
<Route path="/settings/system-settings/health" element={<SystemHealthPage />} />
```

## Usage Guide

### Accessing System Settings
1. Log in as a super admin
2. Look for "Paramètres Système" menu in the navigation header
3. Click to expand and see all available options
4. Or navigate directly to `/settings/system-settings/list`

### Common Tasks

#### Create an API Key
1. Go to Clés API
2. Click "Nouvelle Clé"
3. Enter key name and description
4. Click "Créer"
5. Copy and securely store the generated key

#### Create a Backup
1. Go to Sauvegarde et Restauration
2. Click "Nouvelle Sauvegarde"
3. Enter backup name and optional notes
4. Click "Sauvegarder"
5. Monitor backup status

#### Review Audit Logs
1. Go to Journaux d'Audit
2. Use search and filters to find specific entries
3. Click "Exporter" to download CSV for reporting

#### Monitor System Health
1. Go to Santé du Système
2. Review resource usage percentages
3. Check individual health indicators
4. Click "Rafraîchir" to get latest metrics

#### Schedule Maintenance
1. Go to Maintenance Système
2. Review available tasks
3. Click "Exécuter" on pending tasks
4. Monitor progress in real-time

## Security Considerations

1. **API Keys**
   - Never share API keys in plain text
   - Use environment variables for key storage
   - Regularly rotate keys
   - Revoke keys from disabled integrations

2. **Backups**
   - Store backups in secure, off-site locations
   - Test backup restoration regularly
   - Encrypt sensitive backups
   - Document backup procedures

3. **Audit Logs**
   - Regularly review audit logs for suspicious activity
   - Maintain audit logs for compliance requirements
   - Export and archive logs periodically
   - Monitor failed login attempts

4. **System Configuration**
   - Keep password policies up-to-date
   - Monitor resource usage to prevent outages
   - Enable maintenance mode during critical updates
   - Test maintenance tasks in staging first

## Best Practices

1. **Regular Monitoring**
   - Check system health daily
   - Review audit logs weekly
   - Verify backups are running successfully
   - Monitor resource usage trends

2. **Maintenance**
   - Schedule maintenance during low-usage periods
   - Test maintenance tasks before deployment
   - Document all system configuration changes
   - Keep API keys organized and documented

3. **Security**
   - Use strong password policies
   - Enable automatic backups
   - Rotate API keys regularly
   - Monitor unusual audit log activity

4. **Backup Strategy**
   - Create manual backups before major changes
   - Test backup restoration procedures
   - Store backups in multiple locations
   - Document backup schedules

## Troubleshooting

### Cannot Access System Settings
- Verify user role is set to `super_admin`
- Check if user is logged in
- Clear browser cache and try again

### Backup Failed to Create
- Check available disk space
- Verify database connectivity
- Review system health metrics
- Check audit logs for error details

### API Keys Not Working
- Verify key is active (not revoked)
- Check key hasn't expired
- Confirm key has necessary permissions
- Review audit logs for authorization failures

### System Running Slowly
- Check disk usage (should be < 80%)
- Monitor memory usage
- Review active connections count
- Run database optimization maintenance task

## API Endpoint Requirements

Backend must implement these endpoints:

```
Admin System Settings Endpoints:
- GET    /admin/system-settings/config
- PUT    /admin/system-settings/config
- GET    /admin/system-settings/api-keys
- POST   /admin/system-settings/api-keys
- PUT    /admin/system-settings/api-keys/:id
- DELETE /admin/system-settings/api-keys/:id
- GET    /admin/system-settings/backups
- POST   /admin/system-settings/backups
- GET    /admin/system-settings/backups/:id/download
- POST   /admin/system-settings/backups/:id/restore
- DELETE /admin/system-settings/backups/:id
- GET    /admin/system-settings/audit-logs
- GET    /admin/system-settings/audit-logs/export
- GET    /admin/system-settings/maintenance/tasks
- POST   /admin/system-settings/maintenance/tasks/:id/run
- GET    /admin/system-settings/maintenance/tasks/:id
- GET    /admin/system-settings/health
```

## Future Enhancements

- Two-factor authentication for system settings access
- Advanced analytics and reporting
- System performance history graphs
- Automated alerts for critical events
- Integration with external monitoring systems
- LDAP/Active Directory integration
- Advanced backup scheduling with retention policies
- System settings templates for multi-tenant environments
- Compliance report generation (SOC 2, ISO 27001, etc.)
