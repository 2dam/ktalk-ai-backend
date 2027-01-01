// 서버 TTS(Google Cloud)가 실패했을 때 브라우저 내장 음성으로 읽어주는 폴백.
// 서버 음성이 성공하면 그쪽을 쓰고, 실패 시에만 이 모듈이 동작한다.
// 나중에 서버에 TTS 키가 설정되면 자동으로 고품질 음성으로 돌아간다.

export function browserTtsAvailable() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window
}

function pickKoreanVoice() {
  if (!browserTtsAvailable()) return null
  const voices = window.speechSynthesis.getVoices() || []
  return (
    voices.find((v) => v.lang && v.lang.toLowerCase().startsWith('ko')) || null
  )
}

// 화자 표기 -> pitch. 남자 낮게, 여자 높게, 내레이터 기본.
export function pitchForSpeaker(speaker, swap = false) {
  const s = String(speaker || '').toLowerCase()
  let female = null
  if (/(여자|여성|여|female|woman|^b$)/.test(s)) female = true
  else if (/(남자|남성|남|male|man|^a$)/.test(s)) female = false
  if (female === null) return 1.0
  if (swap) female = !female
  return female ? 1.35 : 0.75
}

// "남자: ..." / "여자: ..." / "A: ..." 형식의 대화문을 세그먼트로 나눈다.
// 화자 표기가 없는 줄은 내레이터로 읽는다.
export function parseDialogueSegments(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
  const segments = []
  for (const line of lines) {
    const m = line.match(/^([^:：]{1,12})[:：]\s*(.+)$/)
    if (m && /(남자|여자|남성|여성|남|여|^[A-Za-z]$|화자|내레이터|narrator)/.test(m[1].trim())) {
      segments.push({ speaker: m[1].trim(), text: m[2].trim() })
    } else if (segments.length > 0 && !m) {
      // 화자 표기 없는 이어지는 줄은 직전 화자의 말로 붙인다
      segments[segments.length - 1].text += ' ' + line
    } else {
      segments.push({ speaker: 'narrator', text: line })
    }
  }
  return segments
}

// 세그먼트 하나를 브라우저 음성으로 읽고 끝나면 onEnd 호출.
// 반환값은 취소 함수. speechSynthesis가 없으면 즉시 onEnd.
export function speakSegmentBrowser(segment, { swap = false, onEnd } = {}) {
  if (!browserTtsAvailable() || !segment?.text) {
    onEnd?.()
    return () => {}
  }
  const utterance = new SpeechSynthesisUtterance(segment.text)
  utterance.lang = 'ko-KR'
  utterance.rate = 0.95
  utterance.pitch = pitchForSpeaker(segment.speaker, swap)
  const voice = pickKoreanVoice()
  if (voice) utterance.voice = voice
  let done = false
  const finish = () => {
    if (done) return
    done = true
    onEnd?.()
  }
  utterance.onend = finish
  utterance.onerror = finish
  window.speechSynthesis.speak(utterance)
  return () => {
    done = true
    window.speechSynthesis.cancel()
  }
}

export function cancelBrowserTts() {
  if (browserTtsAvailable()) window.speechSynthesis.cancel()
}

export function pauseBrowserTts() {
  if (browserTtsAvailable()) window.speechSynthesis.pause()
}

export function resumeBrowserTts() {
  if (browserTtsAvailable()) window.speechSynthesis.resume()
}

// 세그먼트 목록을 순서대로 브라우저 음성으로 재생. Promise 반환.
export function speakSegmentsBrowser(segments, { swap = false } = {}) {
  return new Promise((resolve) => {
    if (!browserTtsAvailable() || !segments?.length) {
      resolve(false)
      return
    }
    let index = 0
    const next = () => {
      if (index >= segments.length) {
        resolve(true)
        return
      }
      speakSegmentBrowser(segments[index++], { swap, onEnd: next })
    }
    next()
  })
}
