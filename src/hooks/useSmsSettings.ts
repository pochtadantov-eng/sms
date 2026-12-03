import { useEffect, useState } from 'react'
import { DEFAULT_SETTINGS, type SmsSettings } from '../types'

const STORAGE_KEY = 'sms-prank-settings-v1'

function loadSettings(): SmsSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_SETTINGS
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) }
  } catch {
    return DEFAULT_SETTINGS
  }
}

export function useSmsSettings() {
  const [settings, setSettings] = useState<SmsSettings>(loadSettings)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings))
  }, [settings])

  function update<K extends keyof SmsSettings>(key: K, value: SmsSettings[K]) {
    setSettings((prev) => ({ ...prev, [key]: value }))
  }

  function reset() {
    setSettings(DEFAULT_SETTINGS)
  }

  return { settings, update, reset }
}
