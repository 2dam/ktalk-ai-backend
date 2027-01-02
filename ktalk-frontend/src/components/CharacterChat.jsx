import { useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { AI_URL } from '../api'
import { Bi } from '../EnglishHint'
import { useEnglishHint } from '../englishHintContext'
import { STRINGS } from '../i18n'

const POSES = {
  wave: '/character/dokev-wave.webp',
  present: '/character/dokev-present.webp',
  thumb: '/character/dokev-thumb.webp',
  point: '/character/dokev-point.webp',
}

// 선택한 보조 언어 -> 음성인식 언어 코드
const SPEECH_LANGS = {
  ko: 'ko-KR', en: 'en-US', vi: 'vi-VN', id: 'id-ID',
  th: 'th-TH', zh: 'zh-CN', ja: 'ja-JP', es: 'es-MX', pt: 'pt-BR',
}

function speak(text, onEnd) {
  if (!('speechSynthesis' in window)) { onEnd?.(); return }
  window.speechSynthesis.cancel()
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'ko-KR'
  utterance.rate = 0.9
  if (onEnd) {
    utterance.onend = onEnd
    utterance.onerror = onEnd
  }
  window.speechSynthesis.speak(utterance)
}

function CharacterChat() {
  const { lang } = useEnglishHint()
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const recognitionRef = useRef(null)
  const [input, setInput] = useState('')
  const [language, setLanguage] = useState('')
  const [messages, setMessages] = useState([])
  const [isSending, setIsSending] = useState(false)
  const [error, setError] = useState('')
  const [pose, setPose] = useState('wave')
  const [isListening, setIsListening] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [voiceReply, setVoiceReply] = useState(
    () => localStorage.getItem('ktalk.chatVoice') !== 'off'
  )
  const [micError, setMicError] = useState('')
  // key: "msgIdx-pIdx" -> 'loading' | 'error' | { url, title }
  const [videoLookup, setVideoLookup] = useState({})

  const SpeechRecognition =
    typeof window !== 'undefined'
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null
  const micSupported = Boolean(SpeechRecognition)

  const t = (key) => STRINGS[key]?.[lang] || STRINGS[key]?.en || ''

  // 말풍선이 쌓이면 아래로 스크롤
  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: 'smooth' })
  }, [messages, isSending])

  // 화면을 떠나면 음성/인식 정리
  useEffect(() => () => {
    recognitionRef.current?.abort?.()
    window.speechSynthesis?.cancel?.()
  }, [])

  const toggleVoiceReply = () => {
    setVoiceReply((prev) => {
      const next = !prev
      localStorage.setItem('ktalk.chatVoice', next ? 'on' : 'off')
      if (!next) {
        window.speechSynthesis?.cancel?.()
        setIsSpeaking(false)
      }
      return next
    })
  }

  const handleFindVideo = async (msgIdx, pIdx, source) => {
    const key = `${msgIdx}-${pIdx}`
    setVideoLookup((prev) => ({ ...prev, [key]: 'loading' }))

    try {
      const response = await axios.get(`${AI_URL}/videos/search`, {
        params: { query: source, maxResults: 1, preferShort: true }
      })
      const video = response.data.data?.[0]
      if (video) {
        // window.open()은 카카오톡 인앱 브라우저 등 일부 환경에서 조용히 막혀서
        // 아무 반응이 없는 것처럼 보일 수 있다. 대신 실제 <a> 링크를 화면에 띄워서
        // 사용자가 직접 눌러 이동하게 하면 어떤 브라우저에서도 확실히 작동한다.
        setVideoLookup((prev) => ({
          ...prev,
          [key]: { url: `https://www.youtube.com/watch?v=${video.videoId}`, title: video.title }
        }))
      } else {
        setVideoLookup((prev) => ({ ...prev, [key]: 'error' }))
      }
    } catch (err) {
      setVideoLookup((prev) => ({ ...prev, [key]: 'error' }))
    }
  }

  const sendText = async (rawText) => {
    const text = rawText.trim()
    if (!text || isSending) return

    setMessages((prev) => [...prev, { role: 'user', text }])
    setInput('')
    setIsSending(true)
    setError('')
    setPose('present')

    try {
      const response = await axios.post(`${AI_URL}/phrase-match`, {
        text,
        language: language || undefined
      }, {
        headers: { 'Content-Type': 'application/json; charset=utf-8' }
      })
      const data = response.data
      setMessages((prev) => [...prev, { role: 'character', data }])
      setPose('thumb')
      const firstPhrase = data.phrases?.[0]?.korean
      if (voiceReply && firstPhrase) {
        setIsSpeaking(true)
        speak(firstPhrase, () => setIsSpeaking(false))
      }
    } catch (err) {
      setPose('point')
      setError(
          err.response?.data?.message ||
          '도깨비가 응답하지 못했어요. 잠시 후 다시 시도해 주세요.'
      )
    } finally {
      setIsSending(false)
    }
  }

  const handleSend = (e) => {
    e.preventDefault()
    sendText(input)
  }

  const startListening = () => {
    if (!micSupported || isListening || isSending) return
    setMicError('')
    window.speechSynthesis?.cancel?.()
    setIsSpeaking(false)

    const recognition = new SpeechRecognition()
    recognitionRef.current = recognition
    recognition.lang = SPEECH_LANGS[lang] || 'ko-KR'
    recognition.interimResults = true
    recognition.continuous = false

    let finalText = ''
    recognition.onresult = (event) => {
      let interim = ''
      for (const result of event.results) {
        if (result.isFinal) finalText += result[0].transcript
        else interim += result[0].transcript
      }
      setInput(finalText || interim)
    }
    recognition.onerror = (event) => {
      setIsListening(false)
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        setMicError(t('chatMicDenied'))
      } else if (event.error !== 'aborted') {
        setMicError(t('chatMicError'))
      }
    }
    recognition.onend = () => {
      setIsListening(false)
      if (finalText.trim()) sendText(finalText)
    }

    try {
      recognition.start()
      setIsListening(true)
      setPose('present')
    } catch (err) {
      setMicError(t('chatMicError'))
    }
  }

  const stopListening = () => {
    recognitionRef.current?.stop?.()
  }

  return (
      <div className="dokev-chat">
        <div className="dokev-chat-stage">
          <div className={`dokev-chat-character${isSpeaking ? ' speaking' : ''}${isListening ? ' listening' : ''}`}>
            {Object.entries(POSES).map(([name, src]) => (
                <img
                    key={name}
                    src={src}
                    alt={name === pose ? '도깨비' : ''}
                    aria-hidden={name !== pose}
                    className={name === pose ? 'active' : ''}
                    draggable="false"
                />
            ))}
          </div>
          <div className="dokev-chat-stage-text">
            <h2><Bi k="chatTitle">도깨비와 대화하기</Bi></h2>
            <p><Bi k="chatDesc">하고 싶은 말을 말하거나 입력하면, 도깨비가 K-POP/K-드라마 속 실제 대사로 비슷한 한국어 표현을 찾아줘요.</Bi></p>
            <button
                type="button"
                className="dokev-voice-toggle"
                onClick={toggleVoiceReply}
                aria-pressed={voiceReply}
            >
              {voiceReply ? '🔊' : '🔇'} <Bi k={voiceReply ? 'chatVoiceOn' : 'chatVoiceOff'}>{voiceReply ? '음성 답변 켜짐' : '음성 답변 꺼짐'}</Bi>
            </button>
          </div>
        </div>

        <div className="dokev-chat-list" ref={listRef}>
          {/* 첫 인사 말풍선 */}
          <div className="dokev-row character">
            <img className="dokev-avatar" src={POSES.wave} alt="" />
            <div className="dokev-bubble character">
              <Bi k="chatGreeting">안녕! 나는 도깨비야. 궁금한 한국어 표현을 음성으로든 글로든 물어봐!</Bi>
              {messages.length === 0 && (
                  <div
                      className="dokev-example"
                      onClick={() => inputRef.current?.focus()}
                  >
                    <Bi k="chatExample">예: "I miss you so much" 라고 말해보세요.</Bi>
                  </div>
              )}
            </div>
          </div>

          {messages.map((msg, idx) => (
              msg.role === 'user' ? (
                  <div key={idx} className="dokev-row user">
                    <div className="dokev-bubble user">{msg.text}</div>
                  </div>
              ) : (
                  <div key={idx} className="dokev-row character">
                    <img className="dokev-avatar" src={POSES.thumb} alt="" />
                    <div className="dokev-bubble character wide">
                      <div className="dokev-detected">
                        감지된 언어: {msg.data.detectedLanguage}
                      </div>
                      {msg.data.phrases?.map((phrase, pIdx) => (
                          <div key={pIdx} className="dokev-phrase">
                            <div className="dokev-phrase-korean">
                              {phrase.korean}
                              <button onClick={() => speak(phrase.korean)} aria-label="듣기">
                                🔊
                              </button>
                            </div>
                            <div className="dokev-phrase-roman">{phrase.romanization}</div>
                            <div className="dokev-phrase-meaning">{phrase.meaning}</div>
                            <div className="dokev-phrase-source">
                              🎵 {phrase.source} ({phrase.sourceType})
                            </div>
                            <div className="dokev-phrase-context">
                              {phrase.usageContext}
                            </div>
                            <div className="dokev-phrase-video">
                              {(() => {
                                const found = videoLookup[`${idx}-${pIdx}`]
                                if (found && typeof found === 'object') {
                                  return (
                                      <a href={found.url} target="_blank" rel="noopener noreferrer"
                                         className="dokev-video-link">
                                        ▶ 유튜브에서 열기
                                      </a>
                                  )
                                }
                                return (
                                    <button
                                        onClick={() => handleFindVideo(idx, pIdx, phrase.source)}
                                        disabled={found === 'loading'}
                                        className="dokev-video-button">
                                      {found === 'loading' ? '검색 중...' : '🎬 유튜브에서 보기'}
                                    </button>
                                )
                              })()}
                              {videoLookup[`${idx}-${pIdx}`] === 'error' && (
                                  <span className="dokev-video-error">
                                    영상을 찾지 못했습니다
                                  </span>
                              )}
                            </div>
                          </div>
                      ))}
                    </div>
                  </div>
              )
          ))}
          {isSending && (
              <div className="dokev-row character">
                <img className="dokev-avatar" src={POSES.present} alt="" />
                <div className="dokev-bubble character dokev-thinking">
                  <Bi k="chatThinking">도깨비가 표현을 찾는 중...</Bi>
                </div>
              </div>
          )}
          {error && <p className="dokev-error">⚠ {error}</p>}
          {micError && <p className="dokev-error">🎙️ {micError}</p>}
        </div>

        <form onSubmit={handleSend} className="dokev-chat-form">
          <select value={language} onChange={(e) => setLanguage(e.target.value)} aria-label="입력 언어">
            <option value="">자동 감지 (Auto)</option>
            <option value="en">English</option>
            <option value="ja">日本語</option>
            <option value="zh">中文</option>
            <option value="es">Español</option>
            <option value="vi">Tiếng Việt</option>
            <option value="pt">Português (Brasil)</option>
          </select>
          <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={lang === 'ko' ? '하고 싶은 말을 입력하거나 말해보세요...' : t('chatPlaceholder')}
              disabled={isSending}
          />
          {micSupported && (
              <button
                  type="button"
                  className={`dokev-mic-button${isListening ? ' listening' : ''}`}
                  onClick={isListening ? stopListening : startListening}
                  disabled={isSending}
                  aria-pressed={isListening}
                  aria-label={isListening ? t('chatListening') : t('chatMic')}
              >
                🎙️
                <span>{isListening ? <Bi k="chatListening">듣는 중... 말해보세요</Bi> : <Bi k="chatMic">말하기</Bi>}</span>
              </button>
          )}
          <button type="submit" disabled={isSending} className="dokev-send-button">
            <Bi en="Send">보내기</Bi>
          </button>
        </form>
      </div>
  )
}

export default CharacterChat
