import platformSettingsJson from "@/mock/platform-settings.json"

export type GeneralSettings = {
  platformName: string
  supportEmail: string
  timezone: string
  dataRetentionMonths: number
  maintenanceMode: boolean
}

export type SecuritySettings = {
  requireTwoFactor: boolean
  sessionTimeoutMinutes: number
  auditLogRetentionDays: number
}

type PlatformSettings = {
  general: GeneralSettings
  security: SecuritySettings
}

const settings: PlatformSettings = platformSettingsJson as PlatformSettings

export async function getGeneralSettings(): Promise<GeneralSettings> {
  return settings.general
}

export async function getSecuritySettings(): Promise<SecuritySettings> {
  return settings.security
}

export async function updateGeneralSettings(
  patch: Partial<GeneralSettings>
): Promise<GeneralSettings> {
  settings.general = { ...settings.general, ...patch }
  return settings.general
}

export async function updateSecuritySettings(
  patch: Partial<SecuritySettings>
): Promise<SecuritySettings> {
  settings.security = { ...settings.security, ...patch }
  return settings.security
}
