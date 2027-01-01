import { useCallback, useEffect, useMemo, useState } from 'react'
import { EnglishHintContext, useEnglishHint } from './englishHintContext'
import { LANGUAGES, STRINGS } from './i18n'

const STORAGE_KEY = 'ktalk.lang'
const LEGACY_KEY = 'ktalk.englishHint'
const CODES = LANGUAGES.map((l) => l.code)

function readInitial() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && CODES.includes(saved)) return saved
    // 이전 EN·VI 토글을 꺼둔 사용자는 한국어만 보던 상태이므로 그대로 이어받는다.
    if (localStorage.getItem(LEGACY_KEY) === 'off') return 'ko'
  } catch { /* 저장소 접근 불가 시 아래 추정으로 */ }
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase()
  return CODES.includes(nav) ? nav : 'en'
}

export function EnglishHintProvider({ children }) {
  const [lang, setLangState] = useState(readInitial)

  const setLang = useCallback((next) => {
    if (!CODES.includes(next)) return
    setLangState(next)
    try { localStorage.setItem(STORAGE_KEY, next) } catch { /* 무시 */ }
  }, [])

  useEffect(() => { document.documentElement.lang = lang === 'ko' ? 'ko' : 'ko' }, [lang])

  const value = useMemo(() => ({
    lang,
    setLang,
    enabled: lang !== 'ko',
    toggle: () => setLang(lang === 'ko' ? 'en' : 'ko'),
  }), [lang, setLang])
  return <EnglishHintContext.Provider value={value}>{children}</EnglishHintContext.Provider>
}

/**
 * 한글 문구 아래 줄에 선택한 언어로 보조 안내를 보여준다.
 *   <Bi k="heroCta">무료 학습 유형 진단 시작하기 →</Bi>   // i18n 사전 사용
 *   <Bi en="Features">기능</Bi>                            // 사전에 없으면 영어 대체
 */
export function Bi({ k, en, vi, children }) {
  const { lang } = useEnglishHint()
  if (lang === 'ko') return children
  const entry = k ? STRINGS[k] : null
  const text = entry?.[lang] || (lang === 'vi' ? vi : null) || entry?.en || en
  if (!text) return children
  return (
    <>
      {children}
      <small className="bi-en" lang={lang}>{text}</small>
    </>
  )
}

export function LanguageSelector() {
  const { lang, setLang } = useEnglishHint()
  return (
    <label className="lang-select-wrap">
      <span className="lang-select-icon" aria-hidden="true">🌐</span>
      <select
        className="lang-select"
        value={lang}
        onChange={(e) => setLang(e.target.value)}
        aria-label="Language / 언어 선택"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>{l.label}</option>
        ))}
      </select>
    </label>
  )
}

// 이전 이름 호환
export const EnglishHintToggle = LanguageSelector
