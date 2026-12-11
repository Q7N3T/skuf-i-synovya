const playlist = [
  {
    "title": "Bobby Helms – Jingle Bell Rock",
    "src": "assets/audio/holiday/jingle-bell-rock.m4a"
  },
  {
    "title": "Wham! – Last Christmas",
    "src": "assets/audio/holiday/last-christmas.m4a"
  },
  {
    "title": "Дискотека Авария – Новогодняя",
    "src": "assets/audio/holiday/novogodnyaya.m4a"
  },
  {
    "title": "Mariah Carey – All I Want for Christmas Is You",
    "src": "assets/audio/holiday/all-i-want-for-christmas.m4a"
  },
  {
    "title": "Глюк’oZa – Снег идёт",
    "src": "assets/audio/holiday/sneg-idet.m4a"
  },
  {
    "title": "FEDUK – Хлопья летят наверх",
    "src": "assets/audio/holiday/hlopya-letyat.m4a"
  },
  {
    "title": "Ваня Дмитриенко, Yanix – Иней",
    "src": "assets/audio/holiday/iney.m4a"
  },
  {
    "title": "The Neighbourhood – Sweater Weather",
    "src": "assets/audio/holiday/sweater-weather.m4a"
  },
  {
    "title": "Uma2rman – Кажется",
    "src": "assets/audio/holiday/kazhetsya.m4a"
  },
  {
    "title": "Дима Билан – Я твой номер один",
    "src": "assets/audio/holiday/nomer-odin.m4a"
  },
  {
    "title": "Монеточка – Последняя дискотека",
    "src": "assets/audio/holiday/poslednyaya-diskoteka.m4a"
  },
  {
    "title": "Баста, Гуф – Моя игра",
    "src": "assets/audio/holiday/moya-igra.m4a"
  },
  {
    "title": "Steve Lacy – Oh Yeah?",
    "src": "assets/audio/holiday/oh-yeah.m4a"
  },
  {
    "title": "girl in red – bad idea!",
    "src": "assets/audio/holiday/bad-idea.m4a"
  },
  {
    "title": "The Weeknd – The Hills",
    "src": "assets/audio/holiday/the-hills.m4a"
  },
  {
    "title": "Yanix, Thomas Mraz – Хочу к тебе",
    "src": "assets/audio/holiday/hochu-k-tebe.m4a"
  },
  {
    "title": "GENER8ION, Yung Lean – STORM II",
    "src": "assets/audio/holiday/storm-ii.m4a"
  },
  {
    "title": "Lil Peep, XXXTENTACION – Falling Down",
    "src": "assets/audio/holiday/falling-down.m4a"
  },
  {
    "title": "Хаски – Ветром Снегом Зноем",
    "src": "assets/audio/holiday/vetrom-snegom-znoem.m4a"
  }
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
