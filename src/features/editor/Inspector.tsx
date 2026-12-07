import { FPS, layoutNames, poseNames, type Scene } from '../../project/model'

type Props = {
  scene: Scene
  update: (patch: Partial<Scene>) => void
  setPoster: () => void
}

export function Inspector({ scene, update, setPoster }: Props) {
  const character = scene.character
  const patchCharacter = (patch: Partial<Scene['character']>) =>
    update({ character: { ...character, ...patch } })
  return (
    <aside className="inspector panel" aria-label="장면 편집">
      <h2>장면 편집</h2>
      <label>
        장면 제목
        <input
          maxLength={80}
          value={scene.title}
          onChange={(e) => update({ title: e.target.value })}
        />
      </label>
      <label>
        레이아웃
        <select
          value={scene.layout}
          onChange={(e) =>
            update({ layout: e.target.value as Scene['layout'] })
          }
        >
          {Object.entries(layoutNames).map(([key, label]) => (
            <option key={key} value={key}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <label>
        {scene.layout === 'steps' ? '단계 문구 (한 줄에 한 단계)' : '화면 문구'}
        <textarea
          rows={3}
          maxLength={320}
          value={scene.body}
          onChange={(e) => update({ body: e.target.value })}
        />
      </label>
      {scene.layout === 'code' && (
        <>
          <label>
            코드
            <textarea
              className="code-input"
              rows={7}
              spellCheck={false}
              maxLength={2400}
              value={scene.code}
              onChange={(e) => {
                const code = e.target.value
                update({
                  code,
                  highlightLine:
                    scene.highlightLine &&
                    scene.highlightLine <= code.split('\n').length
                      ? scene.highlightLine
                      : null,
                })
              }}
            />
          </label>
          <label>
            강조 줄
            <select
              value={scene.highlightLine ?? ''}
              onChange={(e) =>
                update({ highlightLine: Number(e.target.value) || null })
              }
            >
              <option value="">없음</option>
              {scene.code.split('\n').map((_, i) => (
                <option key={i} value={i + 1}>
                  {i + 1}번째 줄
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      <fieldset>
        <legend>수달점</legend>
        <label className="check">
          <input
            type="checkbox"
            checked={character.visible}
            onChange={(e) => patchCharacter({ visible: e.target.checked })}
          />{' '}
          캐릭터 표시
        </label>
        {character.visible && (
          <>
            <label>
              포즈
              <select
                value={character.pose}
                onChange={(e) =>
                  patchCharacter({
                    pose: e.target.value as typeof character.pose,
                  })
                }
              >
                {Object.entries(poseNames).map(([key, name]) => (
                  <option key={key} value={key}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              말풍선
              <textarea
                rows={2}
                maxLength={160}
                value={character.speech}
                onChange={(e) => patchCharacter({ speech: e.target.value })}
              />
            </label>
          </>
        )}
      </fieldset>
      <fieldset>
        <legend>타이밍</legend>
        <label>
          재생 길이 (프레임)
          <input
            type="number"
            min={FPS}
            max={FPS * 60}
            key={scene.id + '-' + scene.durationInFrames}
            defaultValue={scene.durationInFrames}
            onBlur={(e) => {
              const value = e.target.valueAsNumber
              if (!Number.isInteger(value) || value < FPS || value > FPS * 60) {
                e.target.value = String(scene.durationInFrames)
                return
              }
              update({
                durationInFrames: value,
                posterFrame: Math.min(scene.posterFrame, value - 1),
              })
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur()
            }}
          />
        </label>
        <div className="poster">
          <span>
            대표 프레임 <b>{scene.posterFrame}</b>
          </span>
          <button onClick={setPoster}>현재 화면 지정</button>
        </div>
      </fieldset>
    </aside>
  )
}
