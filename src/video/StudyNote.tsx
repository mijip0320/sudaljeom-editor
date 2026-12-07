import { AbsoluteFill, Series, interpolate, useCurrentFrame } from 'remotion'
import { poseNames, type Scene } from '../project/model'
import './video.css'

const twoDigits = (n: number) => String(n).padStart(2, '0')

export function SceneFrame({
  scene,
  index,
  count,
}: {
  scene: Scene
  index: number
  count: number
}) {
  const frame = useCurrentFrame()
  const enter = (start: number) =>
    interpolate(frame, [start, start + 8], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    })
  const lines = scene.code.split('\n')
  return (
    <AbsoluteFill className={'film film-' + scene.layout}>
      <div className="film-head">
        <span>수달점의 개발 노트</span>
        <span>
          {twoDigits(index + 1)} / {twoDigits(count)}
        </span>
      </div>
      <div className="film-content">
        <div className="film-kicker">
          {scene.layout === 'code'
            ? 'CODE NOTE'
            : scene.layout === 'steps'
              ? 'RECAP'
              : 'REACT NOTE'}
        </div>
        <h2>{scene.title}</h2>
        {scene.layout !== 'steps' && <p className="film-body">{scene.body}</p>}
        {scene.layout === 'notice' && (
          <div className="chat-card">
            <div className="chat-top">
              <span>●</span> B방 채팅
            </div>
            <div className="chat-notice" style={{ opacity: enter(8) }}>
              <b>A</b>
              <div>
                <strong>A방</strong>
                <small>새 메시지가 도착했어요.</small>
              </div>
            </div>
          </div>
        )}
        {scene.layout === 'code' && (
          <div
            className="film-code"
            style={{ fontSize: Math.min(38, 570 / Math.max(14, lines.length)) }}
          >
            {lines.map((line, i) => (
              <div
                key={i}
                className={
                  scene.highlightLine === i + 1 && frame >= 8 ? 'highlight' : ''
                }
              >
                <i>{i + 1}</i>
                <code>{line || ' '}</code>
              </div>
            ))}
          </div>
        )}
        {scene.layout === 'steps' && (
          <ol className="film-steps">
            {scene.body
              .split('\n')
              .filter(Boolean)
              .map((step, i) => (
                <li
                  key={i}
                  style={{
                    opacity: enter(
                      Math.min(i * 8, scene.durationInFrames - 10),
                    ),
                  }}
                >
                  <b>{twoDigits(i + 1)}</b>
                  {step}
                </li>
              ))}
          </ol>
        )}
      </div>
      {scene.character.visible && (
        <div
          className="film-character"
          style={{ opacity: enter(scene.layout === 'steps' ? 18 : 10) }}
        >
          <span className="pose">{poseNames[scene.character.pose]}</span>
          {scene.character.speech && (
            <div className="speech">{scene.character.speech}</div>
          )}
        </div>
      )}
      <div className="film-footer">
        <span>SUDALJEOM</span>
        <div>
          {Array.from({ length: count }, (_, i) => (
            <i key={i} className={i === index ? 'on' : ''} />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  )
}

export function StudyNote({ scenes }: { scenes: Scene[] }) {
  return (
    <Series>
      {scenes.map((scene, index) => (
        <Series.Sequence
          key={scene.id}
          durationInFrames={scene.durationInFrames}
        >
          <SceneFrame scene={scene} index={index} count={scenes.length} />
        </Series.Sequence>
      ))}
    </Series>
  )
}
