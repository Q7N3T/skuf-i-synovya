// A soft music-box arrangement of the traditional Jingle Bells melody.
const melody = [
  [76,1],[76,1],[76,2],[76,1],[76,1],[76,2],
  [76,1],[79,1],[72,1.5],[74,.5],[76,4],
  [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],
  [76,1],[74,1],[74,1],[76,1],[74,2],[79,2],
  [76,1],[76,1],[76,2],[76,1],[76,1],[76,2],
  [76,1],[79,1],[72,1.5],[74,.5],[76,4],
  [77,1],[77,1],[77,1.5],[77,.5],[77,1],[76,1],[76,1],[76,.5],[76,.5],
  [79,1],[79,1],[77,1],[74,1],[72,4],[0,2],
]

export function setupHolidayMusic(button) {
  let context, output, timer, wanted = false, quiet = false, index = 0, next = 0

  function volume() {
    if (!output) return
    const level = document.hidden || !wanted || quiet ? 0 : .10
    output.gain.setTargetAtTime(level, context.currentTime, .04)
  }

  function bell(midi, start, duration) {
    for (const [ratio, level] of [[1,.28],[2,.06],[3,.025]]) {
      const tone = context.createOscillator()
      const envelope = context.createGain()
      tone.frequency.value = 440 * 2 ** ((midi - 69) / 12) * ratio
      envelope.gain.setValueAtTime(.0001, start)
      envelope.gain.exponentialRampToValueAtTime(level, start + .014)
      envelope.gain.exponentialRampToValueAtTime(.0001, start + duration)
      tone.connect(envelope).connect(output)
      tone.start(start)
      tone.stop(start + duration)
    }
  }

  function schedule() {
    if (!wanted || document.hidden) { next = 0; return }
    const now = context.currentTime
    if (next < now) next = now + .04
    while (next < now + .22) {
      const [note, beats] = melody[index]
      if (note) bell(note, next, Math.min(1.25, beats * .52 + .16))
      next += beats * .46
      index = (index + 1) % melody.length
    }
  }

  button.addEventListener('click', async () => {
    wanted = !wanted
    button.setAttribute('aria-pressed', String(wanted))
    button.textContent = wanted ? '♫ Фон включён' : '♫ Новогодний фон'
    if (!wanted) {
      clearInterval(timer)
      timer = undefined
      volume()
      return
    }
    try {
      if (!context) {
        context = new AudioContext()
        output = context.createGain()
        output.gain.value = 0
        output.connect(context.destination)
      }
      await context.resume()
      if (!wanted || timer) return
      volume()
      schedule()
      timer = setInterval(schedule, 90)
    } catch {
      wanted = false
      button.setAttribute('aria-pressed', 'false')
      button.textContent = '♫ Звук недоступен'
    }
  })
  document.addEventListener('visibilitychange', volume)
  return value => { quiet = value; volume() }
}
