import { useCallback, useEffect, useMemo, useState } from 'react'
import { EnglishHintContext, useEnglishHint } from './englishHintContext'
import { LANGUAGES, STRINGS } from './i18n'

const STORAGE_KEY = 'ktalk.lang'
const LEGACY_KEY = 'ktalk.englishHint'
const CODES = LANGUAGES.map((l) => l.code)

function readInitial() {
  const nav = (navigator.language || 'en').slice(0, 2).toLowerCase()
  const suggested = CODES.includes(nav) ? nav : 'en'
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved && CODES.includes(saved)) return { lang: saved, suggested, isFirstVisit: false }
    // 이전 EN·VI 토글을 꺼둔 사용자는 한국어만 보던 상태이므로 그대로 이어받는다.
    if (localStorage.getItem(LEGACY_KEY) === 'off') return { lang: 'ko', suggested, isFirstVisit: false }
  } catch { /* 저장소 접근 불가 시 아래 추정으로 */ }
  // 언어 선택 기록이 없는 첫 방문: 추정 언어로 시작하되 선택 창을 먼저 띄운다.
  return { lang: suggested, suggested, isFirstVisit: true }
}

const SUGGESTED_LABEL = {
  ko: '추천', en: 'Suggested', vi: 'Gợi ý', id: 'Disarankan',
  th: 'แนะนำ', zh: '推荐', ja: 'おすすめ', es: 'Sugerido', pt: 'Sugerido',
}
const CHANGE_LATER_LABEL = {
  ko: '상단 🌐 메뉴에서 언제든 바꿀 수 있어요.',
  en: 'You can change it anytime from the 🌐 menu at the top.',
  vi: 'Bạn có thể đổi bất cứ lúc nào ở menu 🌐 phía trên.',
  id: 'Kamu bisa mengubahnya kapan saja lewat menu 🌐 di atas.',
  th: 'เปลี่ยนได้ตลอดเวลาที่เมนู 🌐 ด้านบน',
  zh: '可随时在上方🌐菜单中更改。',
  ja: '上の🌐メニューからいつでも変更できます。',
  es: 'Puedes cambiarlo cuando quieras en el menú 🌐 de arriba.',
  pt: 'Você pode mudar quando quiser no menu 🌐 acima.',
}

export function EnglishHintProvider({ children }) {
  const [initial] = useState(readInitial)
  const [lang, setLangState] = useState(initial.lang)
  const [showLangModal, setShowLangModal] = useState(initial.isFirstVisit)

  const setLang = useCallback((next) => {
    if (!CODES.includes(next)) return
    setLangState(next)
    try { localStorage.setItem(STORAGE_KEY, next) } catch { /* 무시 */ }
  }, [])

  // 선택 창에서 고르면 저장하고 닫는다. 그냥 닫으면 추정 언어로 저장해 다시 뜨지 않는다.
  const chooseLang = useCallback((next) => {
    setLang(next)
    setShowLangModal(false)
  }, [setLang])
  const dismissLangModal = useCallback(() => {
    setLang(initial.suggested)
    setShowLangModal(false)
  }, [setLang, initial.suggested])

  useEffect(() => { document.documentElement.lang = lang === 'pt' ? 'pt-BR' : lang }, [lang])

  useEffect(() => {
    if (!showLangModal) return undefined
    const onKey = (e) => { if (e.key === 'Escape') dismissLangModal() }
    document.addEventListener('keydown', onKey)
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prevOverflow
    }
  }, [showLangModal, dismissLangModal])

  const value = useMemo(() => ({
    lang,
    setLang,
    enabled: lang !== 'ko',
    toggle: () => setLang(lang === 'ko' ? 'en' : 'ko'),
  }), [lang, setLang])
  return (
    <EnglishHintContext.Provider value={value}>
      {children}
      {showLangModal && (
        <div
          className="lang-modal-backdrop"
          role="presentation"
          onClick={dismissLangModal}
        >
          <div
            className="lang-modal"
            role="dialog"
            aria-modal="true"
            aria-label="언어를 선택하세요 / Choose your language"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="lang-modal-close"
              aria-label="닫기 / Close"
              onClick={dismissLangModal}
            >
              ×
            </button>
            <div className="lang-modal-icon" aria-hidden="true">🌐</div>
            <h2 className="lang-modal-title">
              언어를 선택하세요
              <small>Choose your language</small>
            </h2>
            <div className="lang-modal-grid">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  lang={l.code}
                  className={`lang-modal-button${l.code === initial.suggested ? ' suggested' : ''}`}
                  onClick={() => chooseLang(l.code)}
                >
                  <span>{l.label}</span>
                  {l.code === initial.suggested && (
                    <small className="lang-modal-badge">★ {SUGGESTED_LABEL[l.code]}</small>
                  )}
                </button>
              ))}
            </div>
            <p className="lang-modal-note" lang={initial.suggested}>
              {CHANGE_LATER_LABEL[initial.suggested]}
            </p>
          </div>
        </div>
      )}
    </EnglishHintContext.Provider>
  )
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
