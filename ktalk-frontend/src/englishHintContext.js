import { createContext, useContext } from 'react'

// 보조 안내 언어. 한국어 문구 아래에 선택한 언어로 보조줄을 보여준다.
// 'ko'면 보조줄 없이 한국어만 보인다.
export const EnglishHintContext = createContext({ lang: 'en', setLang: () => {}, enabled: true, toggle: () => {} })

export function useEnglishHint() {
  return useContext(EnglishHintContext)
}
