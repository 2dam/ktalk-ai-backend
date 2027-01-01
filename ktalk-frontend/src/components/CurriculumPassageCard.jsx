import { useState } from 'react'
import axios from 'axios'
import { API_BASE, authHeaders } from '../api'
import ClickableKorean from './ClickableKorean'
import CurriculumProblemCard from './CurriculumProblemCard'
import { parseDialogueSegments, speakSegmentsBrowser, cancelBrowserTts } from '../ttsFallback'

const CURRICULUM_URL = `${API_BASE}/api/curriculum`

function playSegmentsSequentially(segments) {
  return segments.reduce(
    (chain, segment) => chain.then(() => new Promise((resolve) => {
      const audio = new Audio(`data:audio/mp3;base64,${segment.audioContent}`)
      audio.onended = resolve
      audio.onerror = resolve
      audio.play().catch(resolve)
    })),
    Promise.resolve(),
  )
}

/**
 * 지문 하나(듣기 대화 또는 읽기 지문) + 거기 딸린 문제들. 듣기 지문은 재생 버튼을 누르면
 * 화자별 음성을 순서대로 이어서 재생한다.
 */
function CurriculumPassageCard({ passage, index }) {
  const [playing, setPlaying] = useState(false)

  const handlePlay = async () => {
    if (playing) {
      cancelBrowserTts()
      setPlaying(false)
      return
    }
    setPlaying(true)
    try {
      const res = await axios.get(`${CURRICULUM_URL}/passages/${passage.id}/audio`, { headers: authHeaders() })
      if (res.data?.success && res.data.data?.length) {
        await playSegmentsSequentially(res.data.data)
      } else {
        // 서버 TTS 실패 시 브라우저 내장 음성으로 폴백 (오류 문구 표시 안 함)
        await speakSegmentsBrowser(parseDialogueSegments(passage.passageText))
      }
    } catch (err) {
      await speakSegmentsBrowser(parseDialogueSegments(passage.passageText))
    } finally {
      setPlaying(false)
    }
  }

  return (
    <div style={{ padding: '16px', border: '1px solid #eee', borderRadius: '10px', marginBottom: '14px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px', flexWrap: 'wrap' }}>
        <span style={{
          fontSize: '12px', padding: '2px 8px', borderRadius: '999px',
          backgroundColor: '#eef2ff', color: '#4338ca',
        }}>
          {index + 1}. {passage.category === 'LISTENING' ? '듣기' : '읽기'}
          {passage.subType ? ` · ${passage.subType}` : ''}
        </span>
        {passage.hasAudio && (
          <button
            type="button"
            onClick={handlePlay}
            style={{
              border: 'none', background: 'none', cursor: 'pointer',
              fontSize: '13px', color: '#2563eb', padding: 0,
            }}
          >
            {playing ? '⏹ 중지' : '🔊 대화 듣기'}
          </button>
        )}
      </div>

      <div style={{ whiteSpace: 'pre-wrap', fontSize: '14px', lineHeight: 1.7, marginBottom: '10px' }}>
        <ClickableKorean text={passage.passageText} />
      </div>

      {passage.problems.map((problem) => (
        <CurriculumProblemCard key={problem.id} problem={problem} diagramSvg={passage.diagramSvg} />
      ))}
    </div>
  )
}

export default CurriculumPassageCard
