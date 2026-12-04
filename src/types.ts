export type SmsSettings = {
  sender: string
  account: string
  time: string
  amount: string
  source: string
  balance: string
  delaySeconds: number
  desktopMode: boolean
}

export function buildMessage(settings: SmsSettings): string {
  // One continuous SMS line — iOS clamps to ~2 lines with an ellipsis, as on the screenshot.
  return `СЧЁТ${settings.account} ${settings.time} Зачисление ${settings.amount} ${settings.source} Баланс: ${settings.balance}`
}

export const DEFAULT_SETTINGS: SmsSettings = {
  sender: '900',
  account: '2239',
  time: '17:08',
  amount: '100р',
  source: 'со вклада',
  balance: '184.55р',
  delaySeconds: 3,
  desktopMode: false,
}
