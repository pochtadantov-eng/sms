# SMS 900 — прикол

Веб‑приложение‑шутка (+ Capacitor iOS): настраиваешь текст «SMS от 900» и по кнопке шлёшь системное уведомление в стиле Messages (Communication Notification).

## Запуск (веб)

```bash
npm install
npm run dev
```

Сайт на Pages: `https://pochtadantov-eng.github.io/sms/`

## Сборка .ipa через GitHub Actions

Workflow: **Build iOS IPA** (macOS runner + Xcode).

### Обычный SMS900.ipa без secrets

Actions всё равно соберёт артефакт **`SMS900.ipa`**.  
На iPhone он сам не установится, пока не подпишешь (Sideloadly / Apple Developer).

### Подписанный .ipa (Apple Developer)

В **Settings → Secrets and variables → Actions** добавь:

| Secret | Что это |
|---|---|
| `BUILD_CERTIFICATE_BASE64` | `.p12` сертификат в base64 |
| `P12_PASSWORD` | пароль от `.p12` |
| `BUILD_PROVISION_PROFILE_BASE64` | `.mobileprovision` в base64 |
| `KEYCHAIN_PASSWORD` | любой пароль для временного keychain |
| `APPLE_TEAM_ID` | Team ID (10 символов) |
| `IOS_EXPORT_METHOD` | опционально: `ad-hoc`, `development` или `app-store` |

Как закодировать файлы:

```bash
base64 -i Certificates.p12 | pbcopy
base64 -i profile.mobileprovision | pbcopy
```

Потом: **Actions → Build iOS IPA → Run workflow**.  
Артефакт скачается во вкладке run → **sms-900-ios** (`SMS900.ipa`).

Локально на Mac:

```bash
npm run build:ios
npx cap open ios
```

В Xcode включи capability **Communication Notifications** у App target (entitlement уже в репо: `App/App.entitlements`). Профиль подписи тоже должен содержать этот entitlement — иначе iOS покажет обычный баннер без большого аватара.

## Уведомления «как Messages» в iOS‑приложении

На скрине с домашнего экрана — это **Communication Notification**:
- большой круглый аватар отправителя;
- маленький бейдж иконки приложения справа снизу;
- заголовок = имя/номер («900»).

В IPA это делает native‑плагин `SmsCommunication` (`INSendMessageIntent`), зарегистрированный в `MyViewController`.  
Кнопка **«Показать системное уведомление»** на iPhone вызывает именно его.

Ограничения Apple:
- бейдж всегда **иконка нашего приложения** (зелёный bubble), а не настоящий Messages;
- без entitlement Communication Notifications в профиле подписи система может показать обычный баннер без большого аватара.

Поставь задержку 3–5 сек, нажми кнопку, разрели уведомления и сверни приложение.

Это только визуальный прикол и не связано с банком.
