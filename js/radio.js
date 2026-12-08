// «Скуф FM»: плеер «Сейчас играет» из презентации — на сайте. Звук — настоящий, только по нажатию «Играть» или по клику на трек (без автозапуска).
// Если на странице заиграло видео со звуком, радио встаёт на паузу. Анимация идёт, только пока блок на экране.
import { initPlayer } from "./deck-ui.js?v=fm-detail7"
import { addDockControls } from "./player-dock.js?v=1"

const root = document.getElementById("radioPlayer")
if (root) {
  const tracks = [
    {
      "title": "Районы-кварталы",
      "artist": "Звери",
      "duration": 199,
      "art": 0,
      "accent": "#f2a93b",
      "src": "assets/audio/zveri-rayony-kvartaly.mp3",
      "cover": "assets/images/radio/zveri-rayony-kvartaly.jpg",
      "palette": ["#3d9ab6","#0b5b66"]
    },
    {
      "title": "Mr. Brightside",
      "artist": "The Killers",
      "duration": 217,
      "art": 1,
      "accent": "#4cd964",
      "src": "assets/audio/the-killers-mr-brightside.mp3",
      "cover": "assets/images/radio/the-killers-mr-brightside.jpg",
      "palette": ["#2e78b3","#91c2ed"]
    },
    {
      "title": "Крошка моя",
      "artist": "Руки Вверх!",
      "duration": 210,
      "art": 2,
      "accent": "#ff7a5c",
      "src": "assets/audio/ruki-vverh-kroshka-moya.mp3",
      "cover": "assets/images/radio/ruki-vverh-kroshka-moya.jpg",
      "palette": ["#0075ff","#e1121e"]
    },
    {
      "title": "Полковнику никто не пишет",
      "artist": "Би-2",
      "duration": 296,
      "art": 0,
      "accent": "#5b8cff",
      "src": "assets/audio/bi-2-polkovniku.mp3",
      "cover": "assets/images/radio/bi-2-polkovniku.jpeg",
      "palette": ["#3766a0","#934d40"]
    },
    {
      "title": "Take Me Out",
      "artist": "Franz Ferdinand",
      "duration": 286,
      "art": 1,
      "accent": "#f2a93b",
      "src": "assets/audio/franz-ferdinand-take-me-out.mp3",
      "cover": "assets/images/radio/franz-ferdinand-take-me-out.jpg",
      "palette": ["#e6892a","#075569"]
    },
    {
      "title": "Выхода нет",
      "artist": "Сплин",
      "duration": 228,
      "art": 2,
      "accent": "#4cd964",
      "src": "assets/audio/splin-vyhoda-net.mp3",
      "cover": "assets/images/radio/splin-vyhoda-net.webp",
      "palette": ["#7c0922","#b04e5b"]
    },
    {
      "title": "WWW",
      "artist": "Ленинград",
      "duration": 167,
      "art": 0,
      "accent": "#ff7a5c",
      "src": "assets/audio/leningrad-www.mp3",
      "cover": "assets/images/radio/leningrad-www.webp",
      "palette": ["#d8caa6","#283348"]
    },
    {
      "title": "Seven Nation Army",
      "artist": "The White Stripes",
      "duration": 239,
      "art": 1,
      "accent": "#5b8cff",
      "src": "assets/audio/white-stripes-seven-nation-army.mp3",
      "cover": "assets/images/radio/white-stripes-seven-nation-army.jpeg",
      "palette": ["#ed3625","#000070"]
    },
    {
      "title": "Проститься",
      "artist": "Uma2rman",
      "duration": 302,
      "art": 2,
      "accent": "#f2a93b",
      "src": "assets/audio/uma2rman-prostitsya.mp3",
      "cover": "assets/images/radio/uma2rman-prostitsya.jpg",
      "palette": ["#8d1a1a","#000070"]
    },
    {
      "title": "Половинка",
      "artist": "Танцы Минус",
      "duration": 171,
      "art": 0,
      "accent": "#4cd964",
      "src": "assets/audio/tancy-minus-polovinka.mp3",
      "cover": "assets/images/radio/tancy-minus-polovinka.webp",
      "palette": ["#7b1e0a","#bf80ff"]
    },
    {
      "title": "Feel Good Inc.",
      "artist": "Gorillaz",
      "duration": 224,
      "art": 1,
      "accent": "#ff7a5c",
      "src": "assets/audio/gorillaz-feel-good-inc.mp3",
      "cover": "assets/images/radio/gorillaz-feel-good-inc.jpeg",
      "palette": ["#005885","#bfbfbf"]
    },
    {
      "title": "Моя игра",
      "artist": "Баста",
      "duration": 271,
      "art": 2,
      "accent": "#5b8cff",
      "src": "assets/audio/basta-moya-igra.mp3",
      "cover": "assets/images/radio/basta-moya-igra.jpeg",
      "palette": ["#a4936e","#bfbfbf"]
    },
    {
      "title": "Ты узнаешь её",
      "artist": "Корни",
      "duration": 280,
      "art": 0,
      "accent": "#f2a93b",
      "src": "assets/audio/korni-ty-uznaesh-eyo.mp3",
      "cover": "assets/images/radio/korni-ty-uznaesh-eyo.webp",
      "palette": ["#b41301","#cfbcb0"]
    },
    {
      "title": "I Bet You Look Good on the Dancefloor",
      "artist": "Arctic Monkeys",
      "duration": 177,
      "art": 1,
      "accent": "#4cd964",
      "src": "assets/audio/arctic-monkeys-dancefloor.mp3",
      "cover": "assets/images/radio/arctic-monkeys-dancefloor.jpeg",
      "palette": ["#749192","#284648"]
    },
    {
      "title": "Хочешь?",
      "artist": "Земфира",
      "duration": 188,
      "art": 2,
      "accent": "#ff7a5c",
      "src": "assets/audio/zemfira-hochesh.mp3",
      "cover": "assets/images/radio/zemfira-hochesh.jpg",
      "palette": ["#888c8f","#bdbfc2"]
    },
    {
      "title": "Numb",
      "artist": "Linkin Park",
      "duration": 235,
      "art": 0,
      "accent": "#5b8cff",
      "src": "assets/audio/linkin-park-numb.mp3",
      "cover": "assets/images/radio/linkin-park-numb.webp",
      "palette": ["#a59578","#703800"]
    },
    {
      "title": "Пей пиво",
      "artist": "Дискотека Авария",
      "duration": 65,
      "art": 1,
      "accent": "#f2a93b",
      "src": "assets/audio/diskoteka-avariya-pey-pivo.mp3",
      "cover": "assets/images/radio/diskoteka-avariya-pey-pivo.jpeg",
      "palette": ["#da0236","#fdd182"]
    },
    {
      "title": "Hey Ya!",
      "artist": "OutKast",
      "duration": 289,
      "art": 2,
      "accent": "#4cd964",
      "src": "assets/audio/outkast-hey-ya.mp3",
      "cover": "assets/images/radio/outkast-hey-ya.jpeg",
      "palette": ["#d21c24","#dda3a1"]
    },
    {
      "title": "Club Foot",
      "artist": "Kasabian",
      "duration": 210,
      "art": 0,
      "accent": "#ff7a5c",
      "src": "assets/audio/kasabian-club-foot.mp3",
      "cover": "assets/images/radio/kasabian-club-foot.jpg",
      "palette": ["#bfbfbf","#5c5b5b"]
    }
  ]
  const player = initPlayer(root, tracks, { pulse: true, scratch: true, playlist: true })
  const title = root.querySelector(".pl-title")
  function fitTitle() {
    title.style.removeProperty("--radio-title-fit")
    if (!title.clientWidth) return
    const baseSize = parseFloat(getComputedStyle(title).fontSize)
    title.classList.add("pl-title--measuring")
    for (let size = baseSize; title.scrollHeight > title.clientHeight + 1 && size > 10;) {
      size = Math.max(10, size - 1)
      title.style.setProperty("--radio-title-fit", `${size}px`)
    }
    title.classList.remove("pl-title--measuring")
  }
  new ResizeObserver(fitTitle).observe(title)
  document.fonts?.ready.then(fitTitle)
  // плейлист: клик по строке — включить этот трек; активная строка подсвечена
  const picks = [...document.querySelectorAll(".radio__pick")]
  picks.forEach((b) => b.addEventListener("click", () => player.select(+b.dataset.track)))
  function updateTrack(index) {
    fitTitle()
    picks.forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.track === index)))
    root.querySelector(".anketa__cover")?.remove()
    root.classList.remove("pl-has-cover")
    const { cover, accent, palette = [accent, accent] } = tracks[index]
    root.style.setProperty("--radio-color-a", palette[0])
    root.style.setProperty("--radio-color-b", palette[1])
    if (!cover) return
    const image = document.createElement("img")
    image.className = "anketa__cover"
    image.alt = "Обложка альбома"
    image.addEventListener("error", () => {
      if (!image.isConnected) return
      image.remove()
      root.classList.remove("pl-has-cover")
    }, { once: true })
    image.src = cover
    root.querySelector(".pl-deck").append(image)
    root.classList.add("pl-has-cover")
  }
  root.addEventListener("pl:track", ({ detail: { index } }) => updateTrack(index))
  updateTrack(0)
  document.addEventListener("play", (e) => { if (e.target instanceof HTMLVideoElement && !e.target.muted) player.pause() }, true)
  document.addEventListener("volumechange", (e) => { if (e.target instanceof HTMLVideoElement && !e.target.muted && !e.target.paused) player.pause() }, true)
  const stage = root.parentElement
  const section = stage.closest(".section--radio")
  const dock = addDockControls(root, () => closeDock(true))
  const motion = matchMedia("(prefers-reduced-motion: reduce)")
  let trigger, transition
  let started = false
  let visible = false

  function movePlayer(floating) {
    if (floating === (root.parentElement !== stage)) return
    const focused = root.contains(document.activeElement) ? document.activeElement : null
    const previous = root.getBoundingClientRect()
    transition?.cancel()
    if (floating) stage.style.minHeight = `${stage.offsetHeight}px`
    root.classList.toggle("anketa__player", floating)
    root.classList.toggle("anketa__player--radio", floating)
    if (floating) document.body.append(root)
    else {
      dock.reset()
      stage.append(root)
      stage.style.removeProperty("min-height")
    }
    fitTitle()
    const next = root.getBoundingClientRect()
    if (focused && focused !== dock.dismiss) focused.focus({ preventScroll: true })
    if (motion.matches || !root.animate || !previous.width || !next.width) return
    const x = Math.max(-previous.width + 32, Math.min(innerWidth - 32, previous.left)) - next.left
    const y = Math.max(-previous.height + 24, Math.min(innerHeight - 24, previous.top)) - next.top
    transition = root.animate([
      { transformOrigin: "0 0", transform: `translate(${x}px, ${y}px) scale(${previous.width / next.width}, ${previous.height / next.height})` },
      { transformOrigin: "0 0", transform: "none" },
    ], { duration: 440, easing: "cubic-bezier(.2,.8,.25,1)" })
  }

  function closeDock(returnFocus = false) {
    started = false
    player.pause()
    movePlayer(false)
    if (!visible) player.hide()
    if (returnFocus) (trigger ?? root.querySelector('[data-a="play"]')).focus({ preventScroll: true })
  }

  picks.forEach((b) => b.addEventListener("click", () => { trigger = b }, { capture: true }))
  root.addEventListener("pl:play", () => {
    started = true
    player.show()
  })
  root.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && root.classList.contains("anketa__player")) {
      event.preventDefault()
      closeDock(true)
    }
  })
  document.addEventListener("pl:play", (event) => {
    if (event.target !== root && started) closeDock()
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting
    movePlayer(started && !visible)
    if (started || visible) player.show()
    else player.hide()
  }).observe(section ?? stage)
}
