import { fmTracks as tracks } from "./fm-tracks.js?v=1"
// «Скуф FM»: плеер «Сейчас играет» из презентации — на сайте. Звук — настоящий, только по нажатию «Играть» или по клику на трек (без автозапуска).
// Если на странице заиграло видео со звуком, радио встаёт на паузу. Анимация идёт, только пока блок на экране.
import { initPlayer } from "./deck-ui.js?v=fm-detail7"
import { addDockControls } from "./player-dock.js?v=1"

const root = document.getElementById("radioPlayer")
if (root) {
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
