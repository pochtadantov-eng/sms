import type { SmsSettings } from '../types'
import { NotificationBanner } from './NotificationBanner'
import './IosNotification.css'

type Props = {
  settings: SmsSettings
  visible: boolean
  onDismiss: () => void
}

export function IosNotification({ settings, visible, onDismiss }: Props) {
  return (
    <div
      className={`ios-notif-layer ${visible ? 'is-visible' : ''}`}
      aria-live="polite"
      aria-hidden={!visible}
    >
      <button
        type="button"
        className="ios-notif-hit"
        onClick={onDismiss}
        aria-label="Закрыть уведомление"
      >
        <NotificationBanner settings={settings} />
      </button>
    </div>
  )
}
