import { Capacitor } from '@capacitor/core'
import { LocalNotifications } from '@capacitor/local-notifications'
import { SmsCommunication } from './smsCommunication'
import { buildMessage, type SmsSettings } from './types'

function nextId() {
  return Math.floor(Date.now() % 100000000) + Math.floor(Math.random() * 1000)
}

async function ensureWebPermission(): Promise<boolean> {
  if (!('Notification' in window)) return false
  if (Notification.permission === 'granted') return true
  if (Notification.permission === 'denied') return false
  const result = await Notification.requestPermission()
  return result === 'granted'
}

async function ensureIosPermission(): Promise<boolean> {
  const current = await SmsCommunication.checkPermissions()
  if (current.display === 'granted') return true
  const requested = await SmsCommunication.requestPermissions()
  return requested.display === 'granted'
}

async function ensureLocalPermission(): Promise<boolean> {
  const current = await LocalNotifications.checkPermissions()
  if (current.display === 'granted') return true
  const requested = await LocalNotifications.requestPermissions()
  return requested.display === 'granted'
}

export async function sendPhoneNotification(
  settings: SmsSettings,
): Promise<{ ok: boolean; message: string }> {
  const delay = Math.max(0, Number(settings.delaySeconds) || 0)
  const body = buildMessage(settings)
  const title = settings.sender || '900'
  const when = new Date(Date.now() + Math.max(delay, 1) * 1000)

  // iOS app: Communication Notification (avatar + app badge like Messages)
  if (Capacitor.getPlatform() === 'ios') {
    const allowed = await ensureIosPermission()
    if (!allowed) {
      return {
        ok: false,
        message: 'Разреши уведомления для приложения «900» в Настройках iPhone',
      }
    }

    await SmsCommunication.schedule({
      title,
      body,
      delaySeconds: Math.max(delay, 1),
      id: String(nextId()),
    })

    return {
      ok: true,
      message:
        delay > 1
          ? `Готово: баннер с аватаром через ${delay} сек — сверни приложение`
          : 'Готово: баннер с аватаром через 1 сек — сверни приложение',
    }
  }

  if (Capacitor.isNativePlatform()) {
    const allowed = await ensureLocalPermission()
    if (!allowed) {
      return {
        ok: false,
        message: 'Разреши уведомления для приложения в Настройках',
      }
    }

    await LocalNotifications.schedule({
      notifications: [
        {
          id: nextId(),
          title,
          body,
          schedule: { at: when, allowWhileIdle: true },
          sound: 'default',
        },
      ],
    })

    return {
      ok: true,
      message:
        delay > 1
          ? `Уведомление придёт через ${delay} сек — сверни приложение`
          : 'Уведомление уйдёт через 1 сек — можно свернуть приложение',
    }
  }

  const allowed = await ensureWebPermission()
  if (!allowed) {
    return {
      ok: false,
      message: 'Разрешение на уведомления не выдано',
    }
  }

  window.setTimeout(() => {
    new Notification(title, {
      body,
      tag: 'sms-prank-900',
    })
  }, Math.max(delay, 1) * 1000)

  return {
    ok: true,
    message:
      delay > 1
        ? `Уведомление браузера через ${delay} сек (без аватара — нужен IPA)`
        : 'Уведомление браузера через 1 сек (без аватара — нужен IPA)',
  }
}
