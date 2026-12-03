import { useEffect, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { FakeHomeScreen } from './components/FakeHomeScreen'
import { IosNotification } from './components/IosNotification'
import { useSmsSettings } from './hooks/useSmsSettings'
import { sendPhoneNotification } from './notify'
import { buildMessage } from './types'
import './App.css'

export default function App() {
  const { settings, update, reset } = useSmsSettings()
  const [bannerVisible, setBannerVisible] = useState(false)
  const [desktopOpen, setDesktopOpen] = useState(false)
  const [countdown, setCountdown] = useState<number | null>(null)
  const [status, setStatus] = useState('')
  const [sending, setSending] = useState(false)
  const timerRef = useRef<number | null>(null)
  const tickRef = useRef<number | null>(null)
  const isNative = Capacitor.isNativePlatform()

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current)
      if (tickRef.current) window.clearInterval(tickRef.current)
    }
  }, [])

  function clearTimers() {
    if (timerRef.current) window.clearTimeout(timerRef.current)
    if (tickRef.current) window.clearInterval(tickRef.current)
    timerRef.current = null
    tickRef.current = null
  }

  function showBanner() {
    if (settings.desktopMode) setDesktopOpen(true)
    setBannerVisible(true)
    setStatus('Превью‑баннер показан')
    window.setTimeout(() => setBannerVisible(false), 5500)
  }

  function previewBanner() {
    clearTimers()
    setBannerVisible(false)

    const delay = Math.max(0, Number(settings.delaySeconds) || 0)
    if (delay <= 0) {
      showBanner()
      return
    }

    if (settings.desktopMode) setDesktopOpen(true)
    setCountdown(delay)
    setStatus(`Превью через ${delay} сек…`)

    tickRef.current = window.setInterval(() => {
      setCountdown((prev) => {
        if (prev === null || prev <= 1) return 0
        return prev - 1
      })
    }, 1000)

    timerRef.current = window.setTimeout(() => {
      clearTimers()
      setCountdown(null)
      showBanner()
    }, delay * 1000)
  }

  async function sendToPhone() {
    setSending(true)
    setStatus('Запрашиваю разрешение…')
    try {
      const result = await sendPhoneNotification(settings)
      setStatus(result.message)
      if (result.ok && settings.delaySeconds > 1) {
        setCountdown(settings.delaySeconds)
        clearTimers()
        tickRef.current = window.setInterval(() => {
          setCountdown((prev) => {
            if (prev === null || prev <= 1) {
              if (tickRef.current) window.clearInterval(tickRef.current)
              return null
            }
            return prev - 1
          })
        }, 1000)
      }
    } catch (error) {
      setStatus(
        error instanceof Error
          ? error.message
          : 'Не удалось отправить уведомление',
      )
    } finally {
      setSending(false)
    }
  }

  return (
    <div className="app">
      <div className="app__glow" aria-hidden="true" />
      <div className="app__noise" aria-hidden="true" />

      <header className="hero">
        <p className="hero__brand">SMS 900</p>
        <h1 className="hero__title">Прикол‑уведомление как от банка</h1>
        <p className="hero__lead">
          Настрой текст и нажми кнопку — на телефон придёт настоящее системное
          уведомление.
        </p>
      </header>

      <main className="panel">
        <section className="preview-card" aria-label="Превью уведомления">
          <div className="preview-card__label">Так будет выглядеть</div>
          <div className="preview-static">
            <div className="ios-notif ios-notif--static">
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
                <p className="ios-notif__body">{buildMessage(settings)}</p>
              </div>
            </div>
          </div>
        </section>

        <section className="settings" aria-label="Настройки SMS">
          <h2>Настройки</h2>

          <label className="field">
            <span>Отправитель (заголовок уведомления)</span>
            <input
              value={settings.sender}
              onChange={(e) => update('sender', e.target.value)}
              inputMode="numeric"
              maxLength={8}
            />
          </label>

          <div className="field-row">
            <label className="field">
              <span>Счёт (4 цифры)</span>
              <input
                value={settings.account}
                onChange={(e) =>
                  update('account', e.target.value.replace(/\D/g, '').slice(0, 4))
                }
                inputMode="numeric"
                maxLength={4}
              />
            </label>
            <label className="field">
              <span>Время</span>
              <input
                value={settings.time}
                onChange={(e) => update('time', e.target.value)}
                placeholder="17:08"
              />
            </label>
          </div>

          <div className="field-row">
            <label className="field">
              <span>Сумма</span>
              <input
                value={settings.amount}
                onChange={(e) => update('amount', e.target.value)}
                placeholder="100р"
              />
            </label>
            <label className="field">
              <span>Баланс</span>
              <input
                value={settings.balance}
                onChange={(e) => update('balance', e.target.value)}
                placeholder="184.55р"
              />
            </label>
          </div>

          <label className="field">
            <span>Откуда</span>
            <input
              value={settings.source}
              onChange={(e) => update('source', e.target.value)}
              placeholder="со вклада"
              list="sources"
            />
            <datalist id="sources">
              <option value="со вклада" />
              <option value="перевод" />
              <option value="MIR-1234" />
            </datalist>
          </label>

          <label className="field">
            <span>Задержка перед показом (сек)</span>
            <input
              type="number"
              min={0}
              max={120}
              value={settings.delaySeconds}
              onChange={(e) =>
                update('delaySeconds', Math.max(0, Number(e.target.value) || 0))
              }
            />
          </label>

          <label className="toggle">
            <input
              type="checkbox"
              checked={settings.desktopMode}
              onChange={(e) => update('desktopMode', e.target.checked)}
            />
            <span>Превью на фоне «рабочего стола»</span>
          </label>
        </section>

        <section className="actions">
          <button
            type="button"
            className="btn btn--primary"
            onClick={sendToPhone}
            disabled={sending}
          >
            {sending
              ? 'Отправляю…'
              : countdown !== null && countdown > 0
                ? `На телефон через ${countdown}…`
                : 'Отправить на телефон'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={previewBanner}>
            Только превью‑баннер в приложении
          </button>
          <button type="button" className="btn btn--text" onClick={reset}>
            Сбросить к примеру с фото
          </button>
          {status ? <p className="status">{status}</p> : null}
          <p className="hint">
            {isNative
              ? 'После нажатия разреши уведомления и сверни приложение — придёт системный баннер. Имя приложения в шторке будет «900», не Messages.'
              : 'В браузере это системное уведомление сайта. На iPhone лучше поставить IPA или добавить сайт на домашний экран.'}
          </p>
        </section>
      </main>

      <FakeHomeScreen
        active={desktopOpen}
        onExit={() => {
          setDesktopOpen(false)
          setBannerVisible(false)
          clearTimers()
          setCountdown(null)
        }}
      />

      <IosNotification
        settings={settings}
        visible={bannerVisible}
        onDismiss={() => setBannerVisible(false)}
      />
    </div>
  )
}
