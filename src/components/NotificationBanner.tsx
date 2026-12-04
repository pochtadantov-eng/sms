import type { SmsSettings } from '../types'
import { buildMessage } from '../types'

type Props = {
  settings: SmsSettings
  staticPreview?: boolean
}

/** Visual clone of an iOS Messages Communication Notification. */
export function NotificationBanner({ settings, staticPreview }: Props) {
  const body = buildMessage(settings)

  return (
    <div
      className={`ios-notif ${staticPreview ? 'ios-notif--static' : ''}`}
      aria-hidden={staticPreview ? true : undefined}
    >
      <div className="ios-notif__avatar-wrap">
        <div className="ios-notif__avatar" aria-hidden="true">
          <svg viewBox="0 0 40 40" className="ios-notif__person">
            <circle cx="20" cy="20" r="20" fill="#C7C7CC" />
            <circle cx="20" cy="15" r="7.2" fill="#fff" />
            <ellipse cx="20" cy="34" rx="13" ry="11" fill="#fff" />
          </svg>
        </div>
        <div className="ios-notif__messages-badge" aria-hidden="true">
          <svg viewBox="0 0 20 20" width="20" height="20">
            <rect width="20" height="20" rx="4.6" fill="#34C759" />
            <path
              fill="#fff"
              d="M10 4.2c-3.3 0-6 2.2-6 4.9 0 1.7 1 3.2 2.6 4.1v2.3l2.4-1.3c.3.05.7.08 1 .08 3.3 0 6-2.2 6-4.9S13.3 4.2 10 4.2z"
            />
          </svg>
        </div>
      </div>

      <div className="ios-notif__content">
        <div className="ios-notif__header">
          <span className="ios-notif__sender">{settings.sender}</span>
          <span className="ios-notif__when">сейчас</span>
        </div>
        <p className="ios-notif__body">{body}</p>
      </div>
    </div>
  )
}
