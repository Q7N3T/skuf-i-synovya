const playlist = [
  { title: 'Jingle Bells', src: 'assets/audio/quiz-jingle-bells.mp3' },
]

function clock(seconds) {
  const whole = Math.max(0, Math.floor(seconds))
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`
}

export function setupHolidayMusic() {
  const get = id => document.getElementById(id)
  const play = get('holiday-music')
  const previous = get('holiday-prev')
  const next = get('holiday-next')
  const title = get('holiday-title')
  const seek = get('holiday-seek')
  const elapsed = get('holiday-elapsed')
  const duration = get('holiday-duration')
  const status = get('holiday-status')
  const audio = new Audio()
  audio.preload = 'metadata'
  audio.volume = .35
  audio.loop = playlist.length === 1
  let index = 0
  let request = 0

  function setStatus(message = '') {
    status.textContent = message
    status.hidden = !message
  }

  function paintTime() {
    const length = audio.duration
    const ready = Number.isFinite(length) && length > 0
    seek.disabled = !ready
    seek.max = ready ? String(length) : '0'
    seek.value = ready ? String(audio.currentTime) : '0'
    const time = clock(audio.currentTime)
    elapsed.textContent = time
    duration.textContent = ready ? clock(length) : '–:––'
    seek.style.setProperty('--seek-progress', ready ? `${(audio.currentTime / length) * 100}%` : '0%')
    seek.setAttribute('aria-valuetext', ready ? `${time} из ${clock(length)}` : time)
  }

  function paintControls() {
    const playing = !audio.paused && !audio.ended
    play.setAttribute('aria-label', playing ? 'Пауза' : 'Воспроизвести')
    play.firstElementChild.textContent = playing ? 'Ⅱ' : '▶'
  }

  function loadTrack(position) {
    ++request
    audio.pause()
    index = (position + playlist.length) % playlist.length
    const track = playlist[index]
    title.textContent = track.title
    title.title = track.title
    audio.src = track.src
    setStatus()
    paintTime()
    paintControls()
  }

  async function start() {
    const token = ++request
    setStatus()
    try {
      await audio.play()
    } catch (error) {
      if (token === request && error.name !== 'AbortError') setStatus('Не удалось воспроизвести трек.')
    }
  }

  function step(direction, autoPlay = false) {
    const wasPlaying = !audio.paused && !audio.ended
    loadTrack(index + direction)
    if (wasPlaying || autoPlay) void start()
  }

  previous.disabled = next.disabled = playlist.length < 2
  previous.addEventListener('click', () => step(-1))
  next.addEventListener('click', () => step(1))
  play.addEventListener('click', () => {
    if (audio.paused) void start()
    else { ++request; audio.pause() }
  })
  seek.addEventListener('input', () => {
    if (!seek.disabled) audio.currentTime = Number(seek.value)
    paintTime()
  })
  for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'emptied']) {
    audio.addEventListener(event, paintTime)
  }
  for (const event of ['play', 'pause', 'ended']) audio.addEventListener(event, paintControls)
  audio.addEventListener('ended', () => { if (playlist.length > 1) step(1, true) })
  audio.addEventListener('error', () => { paintTime(); paintControls(); setStatus('Трек недоступен.') })
  loadTrack(0)

  return quiet => { audio.muted = quiet }
}
