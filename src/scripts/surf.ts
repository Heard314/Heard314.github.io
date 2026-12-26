// 在读者主动开启后用两层滤波白噪声合成海浪，切换页面时沿用同一音频上下文。

// 片段的秒数控制噪声缓冲大小，每层按各自的潮汐周期、截止频率和音量起伏。
const BUFFER_SECONDS = 8
const swells = [
  { periodSeconds: 9.4, cutoffHz: 410, volume: 0.26 },
  { periodSeconds: 6.7, cutoffHz: 1250, volume: 0.065 },
]
// beach 持有音频资源，仅首次点按时创建。
let beach: AudioContext | undefined

/** 为当前标签页建立独立的海浪声源。 */
function createSea(): AudioContext {
  // context 是声音的所有者，foam 储存单声道波形，samples 为浮点采样值。
  const context = new AudioContext()
  const foam = context.createBuffer(1, context.sampleRate * BUFFER_SECONDS, context.sampleRate)
  const samples = foam.getChannelData(0)
  // index 为采样下标，噪声对称分布在零点两侧。
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1
  // 每层的 source 负责循环，filter 柔化高频，gain 和 tide 控制周期性音量。
  for (const { periodSeconds, cutoffHz, volume } of swells) {
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()
    const tide = context.createOscillator()
    const depth = context.createGain()
    source.buffer = foam
    source.loop = true
    filter.type = 'lowpass'
    filter.frequency.value = cutoffHz
    gain.gain.value = volume
    tide.frequency.value = 1 / periodSeconds
    // depth 是潮汐起伏幅度，保留一小部分持续的海面底噪。
    const swellRatio = 0.82
    depth.gain.value = volume * swellRatio
    tide.connect(depth).connect(gain.gain)
    source.connect(filter).connect(gain).connect(context.destination)
    tide.start()
    source.start()
  }
  return context
}

/** 将播放器状态同步到当前页的开关。 */
export function showPlayback(): void {
  // toggle 为海浪开关，playing 和 label 反映实际播放状态与下一次操作。
  const toggle = document.querySelector<HTMLButtonElement>('#sound')
  if (!toggle) return
  const playing = beach?.state === 'running'
  const label = playing ? '暂停海浪声' : '播放海浪声'
  toggle.setAttribute('aria-pressed', String(playing))
  toggle.setAttribute('aria-label', label)
  toggle.title = label
}

/** 用户点击时切换播放和静音，暂停时不再处理音频采样。 */
export async function togglePlayback(): Promise<void> {
  if (!beach) {
    beach = createSea()
    beach.onstatechange = showPlayback
    await beach.resume()
  } else if (beach.state === 'running') await beach.suspend()
  else await beach.resume()
  showPlayback()
}
