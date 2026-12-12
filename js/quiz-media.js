const props = {
  '0:0:1': '<figure class="quiz-prop quiz-prop--archive"><img src="assets/team/grekov.webp?v=6" alt="Пиксельный портрет из архива бара"><figcaption><b>Архив бара</b><p class="mono">2007</p></figcaption></figure>',
  '1:1:0': '<div class="quiz-prop quiz-prop--calendar"><b>Карточка закупки</b><strong>18 декабря</strong><p>Товар получен. На проверку – пять календарных дней.</p><p class="quiz-calendar-days mono">18 · 19 · 20 · 21 · 22 · 23 · 24</p></div>',
  '0:0:0': '<div class="quiz-prop"><b>Касса · чек</b><p>Светлое, 0,5 л · 290 ₽</p><p>«Рыбный день» · 590 ₽</p><p class="mono">ИТОГО · ▓▓▓ ₽</p></div>',
  '0:0:2': '<figure class="quiz-prop quiz-prop--consoles"><b>Игровой уголок бара</b><img src="assets/px/games-collage.webp?v=1" alt="Пиксельная иллюстрация двух приставок и геймпадов"></figure>',
  '1:3:0': '<div class="quiz-prop"><b>Доверенность</b><p>ООО «Скуф и сыновья» уполномочивает управляющего подписывать заказы на закупку.</p><p>Место выдачи · Москва<br>Дата совершения · __________<br>Подпись директора · имеется</p></div>',
}
const songs = {
  cartoon: ['assets/audio/gorillaz-feel-good-inc.mp3', 3, 8],
  pop: ['assets/audio/ruki-vverh-kroshka-moya.mp3', 6, 8],
  radio: ['assets/audio/zveri-rayony-kvartaly.mp3', 2, 8],
  victory: ['assets/audio/dinastiya.mp3', 0, 7],
}
const audioCards = {
  '0:3:0': ['cartoon', 'назовите только группу, исполняющую «Feel Good Inc.».'],
  '0:3:1': ['radio', 'кто исполняет «Районы-кварталы»?'],
  '0:3:2': ['message', 'в честь какого мессенджера назван напиток?'],
  '0:3:3': ['pop', 'кто исполняет «Крошку мою»?'],
}
const sounds = {
  message: [[690, 0, .13], [450, .12, .21]],
  receipt: [[150, 0, .06], [160, .08, .05], [160, .16, .08]],
  stamp: [[93, 0, .14]],
}

export function setupQuizMedia(setBackgroundQuiet) {
  const get = id => document.getElementById(id)
  const panel = get('quiz-media')
  const stamp = get('quiz-stamp')
  const notice = get('quiz-notice')
  const celebrate = get('quiz-celebrate')
  let context, audio, clipTimer, noticeTimer, clipToken = 0

  function stop() {
    ++clipToken
    clearTimeout(clipTimer)
    audio?.pause()
    audio = null
    setBackgroundQuiet(false)
    celebrate.textContent = '♫ ДИНАСТИЯ'
  }

  function effect(name) {
    try {
      context ??= new AudioContext()
      void context.resume().catch(() => {})
      const now = context.currentTime
      for (const [frequency, delay, length] of sounds[name]) {
        const osc = context.createOscillator()
        const gain = context.createGain()
        const start = now + delay
        osc.frequency.value = frequency
        osc.type = name === 'message' ? 'sine' : 'triangle'
        gain.gain.setValueAtTime(.14, start)
        gain.gain.exponentialRampToValueAtTime(.001, start + length)
        osc.connect(gain).connect(context.destination)
        osc.start(start)
        osc.stop(start + length)
      }
    } catch { /* The visual prompt stays available when audio is unavailable. */ }
  }

  async function play(name, completed = () => {}) {
    stop()
    setBackgroundQuiet(true)
    const token = clipToken
    const [src, start, length] = songs[name]
    try {
      const clip = new Audio(src)
      audio = clip
      clip.volume = .65
      clip.currentTime = start
      await clip.play()
      if (token !== clipToken) { clip.pause(); return }
      clipTimer = setTimeout(() => { stop(); completed(true) }, length * 1000)
    } catch {
      if (token === clipToken) { stop(); completed(false) }
    }
  }

  function hideNotice() {
    clearTimeout(noticeTimer)
    notice.hidden = true
    get('dad-line').textContent = ''
  }

  function showNotice(withSound = false) {
    hideNotice()
    notice.hidden = false
    get('dad-line').textContent = 'Я вам это на слайде говорил.'
    if (withSound) effect('message')
    noticeTimer = setTimeout(hideNotice, 7000)
  }

  get('dad-message').addEventListener('click', () => showNotice(true))
  get('dismiss-notice').addEventListener('click', hideNotice)
  get('quiz-reask').addEventListener('click', () => {
    stamp.hidden = false
    stamp.textContent = 'БАТЯ ПЕРЕСПРОСИТ'
    effect('stamp')
    stamp.scrollIntoView({ block: 'nearest' })
  })
  celebrate.addEventListener('click', () => {
    if (audio) { stop(); return }
    void play('victory', ok => {
      if (!ok) celebrate.textContent = 'Повторить «ДИНАСТИЮ»'
    })
    celebrate.textContent = '■ Остановить трек'
  })

  function soundCard([kind, fallback]) {
    panel.innerHTML = '<div class="quiz-sound"><button type="button" class="quiz-secondary">▶ Слушать</button><span class="quiz-sound__bars" aria-hidden="true">▂ ▅ ▃ ▆</span><span role="status"></span></div>'
    const button = panel.querySelector('button')
    const status = panel.querySelector('[role=status]')
    button.addEventListener('click', () => {
      if (kind === 'message') {
        effect('message')
        button.textContent = '↻ Повторить'
        status.textContent = 'Батя (20:07) · 1 новое сообщение'
        return
      }
      if (audio) {
        stop()
        status.textContent = ''
        button.textContent = '↻ Повторить'
        return
      }
      button.textContent = '■ Стоп'
      status.textContent = 'Фрагмент трека'
      void play(kind, ok => {
        button.textContent = '↻ Повторить'
        status.textContent = ok ? '' : 'Звук недоступен. Резервный вопрос – ' + fallback
      })
    })
  }

  return {
    stop,
    notice: showNotice,
    open(id) {
      stop()
      hideNotice()
      stamp.hidden = true
      get('quiz-effects').hidden = true
      panel.hidden = !props[id] && !audioCards[id]
      panel.innerHTML = props[id] ?? ''
      if (audioCards[id]) soundCard(audioCards[id])
      if (id === '0:0:0') effect('receipt')
    },
    reveal(id) {
      stop()
      panel.hidden = true
      get('quiz-effects').hidden = false
      if (/^(0:[12]|1:[0-4]):/.test(id)) {
        stamp.hidden = false
        stamp.textContent = 'ПРИНЯТО'
        effect('stamp')
      }
    },
  }
}
