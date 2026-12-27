const PLUCK_S = 1.4
const VOLUME = 0.28
const STRING_DAMPING = 0.996

let audioContext: AudioContext | null = null

export function playPluck(frequency: number): void {
  audioContext ??= new AudioContext()
  if (audioContext.state === 'suspended') void audioContext.resume()
  const source = audioContext.createBufferSource()
  const gain = audioContext.createGain()
  source.buffer = buildKarplusStrongString(audioContext, frequency)
  gain.gain.setValueAtTime(VOLUME, audioContext.currentTime)
  gain.gain.linearRampToValueAtTime(0, audioContext.currentTime + PLUCK_S)
  source.connect(gain).connect(audioContext.destination)
  source.start()
}

function buildKarplusStrongString(context: AudioContext, frequency: number): AudioBuffer {
  const buffer = context.createBuffer(1, context.sampleRate * PLUCK_S, context.sampleRate)
  const samples = buffer.getChannelData(0)
  const period = Math.round(context.sampleRate / frequency)
  for (let position = 0; position < samples.length; position += 1) {
    samples[position] =
      position < period
        ? Math.random() * 2 - 1
        : (((samples[position - period] ?? 0) + (samples[position - period + 1] ?? 0)) / 2) *
          STRING_DAMPING
  }
  return buffer
}
