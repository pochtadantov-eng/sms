import type { SmsSettings } from '../types'
import { buildMessage } from '../types'
import './IosNotification.css'

type Props = {
  settings: SmsSettings
  visible: boolean
  onDismiss: () => void
}

export function IosNotification({ settings, visible, onDismiss }: Props) {
  const body = buildMessage(settings)

  return (
    <div
      className={`ios-notif-layer ${visible ? 'is-visible' : ''}`}
      aria-live="polite"
      aria-hidden={!visible}
    >
      <button
        type="button"
        className="ios-notif"
        onClick={onDismiss}
        aria-label="Закрыть уведомление"
      >
        <div className="ios-notif__avatar-wrap">
          <div className="ios-notif__avatar" aria-hidden="true">
            <svg viewBox="0 0 40 40" className="ios-notif__person">
              <circle cx="20" cy="20" r="20" fill="#8E8E93" />
              <circle cx="20" cy="15" r="7" fill="#fff" />
              <ellipse cx="20" cy="33" rx="12" ry="10" fill="#fff" />
            </svg>
          </div>
          <div className="ios-notif__messages-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="14" height="14">
              <path
                fill="#fff"
                d="M12 2C6.5 2 2 5.9 2 10.7c0 2.9 1.7 5.5 4.3 7.1V22l4-2.2c.6.1 1.1.1 1.7.1 5.5 0 10-3.9 10-8.7S17.5 2 12 2z"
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
      </button>
    </div>
  )
}
