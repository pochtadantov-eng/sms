import './FakeHomeScreen.css'

type Props = {
  active: boolean
  onExit: () => void
}

const APPS = [
  'Почта',
  'Карты',
  'Фото',
  'Камера',
  'Погода',
  'Часы',
  'Заметки',
  'Настройки',
]

export function FakeHomeScreen({ active, onExit }: Props) {
  if (!active) return null

  return (
    <div className="fake-home" role="dialog" aria-label="Имитация рабочего стола">
      <div className="fake-home__status">
        <span>17:09</span>
        <span className="fake-home__island" aria-hidden="true" />
        <span className="fake-home__right">▮▮▮ 30</span>
      </div>

      <div className="fake-home__grid">
        {APPS.map((name) => (
          <div key={name} className="fake-home__app">
            <div className="fake-home__icon" />
            <span>{name}</span>
          </div>
        ))}
      </div>

      <button type="button" className="fake-home__exit" onClick={onExit}>
        Выйти из режима стола
      </button>
    </div>
  )
}
