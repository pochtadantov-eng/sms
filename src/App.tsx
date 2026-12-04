import { useEffect, useRef, useState } from 'react'
import { Capacitor } from '@capacitor/core'
import { FakeHomeScreen } from './components/FakeHomeScreen'
import { IosNotification } from './components/IosNotification'
import { NotificationBanner } from './components/NotificationBanner'
import { useSmsSettings } from './hooks/useSmsSettings'
import { sendPhoneNotification } from './notify'
import './App.css'
import './components/IosNotification.css'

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
          {isNative
            ? 'Настрой текст и нажми кнопку — iPhone покажет системный баннер с аватаром, как SMS от 900.'
            : 'Настрой текст здесь, а баннер «как Messages» придёт из iOS‑приложения (IPA).'}
        </p>
      </header>

      <main className="panel">
        <section className="preview-card" aria-label="Превью уведомления">
          <div className="preview-card__label">Так будет выглядеть</div>
          <div className="preview-static">
            <NotificationBanner settings={settings} staticPreview />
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
                : isNative
                  ? 'Показать системное уведомление'
                  : 'Отправить на телефон'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={previewBanner}>
            Превью‑баннер внутри экрана
          </button>
          <button type="button" className="btn btn--text" onClick={reset}>
            Сбросить к примеру с фото
          </button>
          {status ? <p className="status">{status}</p> : null}
          <p className="hint">
            {isNative
              ? 'Главная кнопка шлёт настоящее системное уведомление приложения «900»: большой аватар и зелёный бейдж. Поставь задержку 3–5 сек и сверни приложение.'
              : 'Аватар как у Messages работает только в IPA на iPhone. Здесь — превью и обычное уведомление браузера.'}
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
