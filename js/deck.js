import { fmTracks } from "./fm-tracks.js?v=1"
// Презентация-защита: масштаб сцены, навигация (клавиши, свайп, кнопки, #номер), анимация слайдов, рикролл.
import { initTabs, initSteps, initMarker, initPlayer } from "./deck-ui.js?v=fm-detail7"
import { initStats } from "./deck-stats.js?v=2026120601"

const $ = (s, r = document) => r.querySelector(s)
const $$ = (s, r = document) => [...r.querySelectorAll(s)]
const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches

const deck = $("#deck"), stage = $("#stage")
const slides = $$(".slide", stage)
const total = slides.length
let index = 0

/* ---------- Масштаб сцены 1600×900 под доступную область */
function fit() {
  const r = deck.getBoundingClientRect()
  const pad = innerWidth < 768 ? 8 : 24
  const scale = Math.min((r.width - pad * 2) / 1600, (r.height - pad * 2) / 900)
  stage.style.setProperty("--scale", Math.max(0.1, scale).toFixed(4))
  // на телефоне в портрете — подсказка повернуть
  const rot = $("#deckRotate")
  if (rot && !rot.dataset.closed) rot.hidden = !(innerWidth < 600 && innerHeight > innerWidth)
}
new ResizeObserver(fit).observe(deck)
addEventListener("orientationchange", fit)
$("#rotateClose")?.addEventListener("click", () => { const r = $("#deckRotate"); r.dataset.closed = "1"; r.hidden = true })

/* ---------- Интерактивные элементы слайдов: живут только пока их слайд открыт */
const parts = []   // { slide, show(), hide() }
const own = (el, api) => el && parts.push({ slide: el.closest(".slide"), ...api })
const docTabs = $("#docTabs"); if (docTabs) own(docTabs, initTabs(docTabs))
const regSteps = $("#regSteps"); if (regSteps) own(regSteps, initSteps(regSteps))
$$("[data-mark-root]").forEach((root) => { const m = initMarker(root); own(root, { show: () => m.draw(), hide: () => m.hide() }) })
const player = $("#deckPlayer")
if (player) {
  const picks = [...player.closest(".slide").querySelectorAll("[data-track-src]")]
  const cover = document.createElement("img")
  cover.className = "s-player__cover"
  cover.alt = ""
  cover.width = cover.height = 144
  cover.addEventListener("error", () => { cover.hidden = true })
  function updateTrack(index) {
    const track = fmTracks[index]
    for (const pick of picks) pick.setAttribute("aria-pressed", String(pick.dataset.trackSrc === track.src))
    cover.hidden = !track.cover
    if (track.cover) cover.src = track.cover
    const [primary, secondary] = track.palette || [track.accent, track.accent]
    player.style.setProperty("--deck-fm-primary", primary)
    player.style.setProperty("--deck-fm-secondary", secondary)
  }
  const api = initPlayer(player, fmTracks, { autoplay: true, pulse: true, scratch: true, playlist: true })
  player.querySelector(".pl-deck").append(cover)
  updateTrack(0)
  player.addEventListener("pl:track", ({ detail }) => updateTrack(detail.index))
  for (const pick of picks) {
    const index = fmTracks.findIndex(track => track.src === pick.dataset.trackSrc)
    if (index >= 0) pick.addEventListener("click", () => api.select(index))
  }
  own(player, api)
}
function partsOn(slide) { parts.forEach((p) => (p.slide === slide ? p.show?.() : p.hide?.())) }

/* ---------- Рикролл (последний слайд): наше видео + надпись + танцующие мы, всё в такт музыке */
const LOCAL = "assets/video/rickroll.mp4"
const RICK = "https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?autoplay=1&rel=0&playsinline=1&modestbranding=1"
// Темп и первый удар вычислены по аудиодорожке клипа: 113,65 уд/мин, первый удар на 0,46 с
const BEAT = 60 / 113.65
const OFFSET = 0.46
let rickRun = null

// по видео — точная синхронизация даже после паузы и перемотки; без видео — по часам
function beatClock(video) {
  const t0 = performance.now()
  return () => (video ? video.currentTime : (performance.now() - t0) / 1000)
}

const rickSlide = $(".slide--rick")

function startShow(clock, video) {
  const gsap = window.gsap
  const big = $("#rickBig"), title = $("#rickTitle")
  let introDone = false

  // через 3 секунды после старта видео — надпись на весь экран, съезжает вниз, и только потом выходим мы
  const intro = () => {
    if (!gsap || reduce) {
      title.style.visibility = "visible"; introDone = true; return
    }
    gsap.set(big, { visibility: "visible" })
    gsap.timeline({ onComplete: () => { introDone = true } })
      .fromTo(big.children, { scale: 3, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: "back.out(2)", stagger: 0.12 })
      .to({}, { duration: 1.4 })
      .to(big, { y: 298, scale: 0.36, duration: 0.9, ease: "expo.inOut" })
      .to(big, { backgroundColor: "rgba(0,0,0,0)", duration: 0.5 }, "<")
      .set(title, { visibility: "visible" }, "-=0.25")
      .fromTo(title, { opacity: 0 }, { opacity: 1, duration: 0.25 }, "<")
      .to(big, { opacity: 0, duration: 0.25 }, "<")
      .set(big, { visibility: "hidden", clearProps: "transform,opacity,backgroundColor" })
      // мы выходим снизу уже танцуя
  }
  let introTimer = 0
  const scheduleIntro = () => { clearTimeout(introTimer); introTimer = setTimeout(intro, 3000) }
  if (video) {
    if (!video.paused && video.currentTime > 0) scheduleIntro()
    else video.addEventListener("playing", scheduleIntro, { once: true })
  } else scheduleIntro()

  let raf = 0
  const tick = () => {
    raf = requestAnimationFrame(tick)
    if (reduce) return
    if (video && video.paused) return
    const t = clock()
    if (t < OFFSET) return
    const f = (t - OFFSET) / BEAT
    const n = Math.floor(f), p = f - n
    if (introDone) {
      const pulse = Math.pow(1 - p, 3)
      title.style.transform = `scale(${1 + 0.09 * pulse}) rotate(${(n % 2 ? 1 : -1) * 1.5 * pulse}deg)`
      title.style.color = n % 4 === 0 ? "var(--c-foam)" : "var(--c-amber)"
    }
  }
  tick()
  // остановка при уходе со слайда
  return () => {
    cancelAnimationFrame(raf); clearTimeout(introTimer)
    gsap?.killTweensOf([big, title, ...big.children])
    ;[big, title, ...big.children].forEach((el) => { el.style.cssText = "" })
  }
}

// Шаг 2: нажали «Получить скидку» — внезапно выезжает плеер и играет рикролл (звук разрешён: это клик посетителя)
function rickOn() {
  const frame = $("#rickFrame")
  if (frame.querySelector("iframe, video")) return
  rickSlide.dataset.state = "play"
  const gsap = window.gsap
  const video = Object.assign(document.createElement("video"), { src: LOCAL, controls: true, autoplay: true, playsInline: true })
  frame.append(video)
  video.play().catch(() => {})
  rickRun = startShow(beatClock(video), video)
  // нет своего файла — YouTube, танец по часам
  video.addEventListener("error", () => {
    rickRun?.(); video.remove()
    frame.append(Object.assign(document.createElement("iframe"), {
      src: RICK, title: "Rick Astley — Never Gonna Give You Up",
      allow: "autoplay; encrypted-media; picture-in-picture; fullscreen", allowFullscreen: true,
    }))
    rickRun = startShow(beatClock(null), null)
  }, { once: true })
  if (gsap && !reduce) {
    gsap.fromTo(frame, { scale: 0.2, rotate: -8, opacity: 0 }, { scale: 1, rotate: 0, opacity: 1, duration: 0.7, ease: "back.out(1.8)", clearProps: "transform,opacity" })
    gsap.fromTo(".s-rick__cap", { opacity: 0, y: -12 }, { opacity: 1, y: 0, duration: 0.5, delay: 0.3, clearProps: "all" })
  }
  try { // засчитать пасхалку «Секретная скидка» на сайте
    const found = JSON.parse(localStorage.getItem("skuf-eggs") || "[]")
    if (!found.includes("rickroll")) { found.push("rickroll"); localStorage.setItem("skuf-eggs", JSON.stringify(found)) }
  } catch {}
}
// уход со слайда — всё в исходное: снова только кнопка и стрелки
function rickOff() {
  rickRun?.(); rickRun = null
  $("#rickFrame iframe, #rickFrame video")?.remove()
  rickSlide.dataset.state = "cta"
}
$("#rickGet").addEventListener("click", rickOn)
// Шаг 0: «Секретная скидка» на слайде «Спасибо» — просто ведёт на слайд с кнопкой
$("#secretBtn").addEventListener("click", () => go(total - 1))

/* ---------- Показатели (слайд 12): анимация живёт только пока слайд открыт */
const statsSlide = $("#statSeg")?.closest(".slide")
const stats = initStats(statsSlide)

/* ---------- Переход между слайдами */
function show(i, dir = 1) {
  const prev = slides[index], next = slides[i]
  const gsap = window.gsap
  slides.forEach((s, k) => { s.classList.toggle("is-active", k === i); s.setAttribute("aria-hidden", String(k !== i)) })
  if (gsap && !reduce && prev !== next) {
    gsap.fromTo(next, { opacity: 0, x: 60 * dir }, { opacity: 1, x: 0, duration: 0.6, ease: "expo.out" })
    gsap.fromTo($$("[data-in]", next), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.7, ease: "expo.out", stagger: 0.06, delay: 0.08 })
    $$(".s-bar i", next).forEach((bar) => gsap.fromTo(bar, { scaleY: 0 }, { scaleY: 1, duration: 0.9, ease: "expo.out", delay: 0.3 }))
  }
  index = i
  $("#deckCount").textContent = `${String(i + 1).padStart(2, "0")} / ${total}`
  $("#deckBar").style.setProperty("--p", (i + 1) / total)
  $("#deckPrev").disabled = i === 0
  $("#deckNext").disabled = i === total - 1
  history.replaceState(null, "", `#${i + 1}`)
  if (i !== total - 1) rickOff()
  stats(slides[i] === statsSlide)
  // после анимации входа слайда — чтобы маркер мерил уже вставший на место текст
  parts.forEach((p) => { if (p.slide !== slides[i]) p.hide?.() })   // уходим со слайда — музыка и анимации стихают сразу
  setTimeout(() => { if (index === i) partsOn(slides[i]) }, reduce ? 0 : 420)
}
function go(i) {
  const n = Math.max(0, Math.min(total - 1, i))
  if (n !== index) show(n, n > index ? 1 : -1)
}

$("#deckPrev").addEventListener("click", () => go(index - 1))
$("#deckNext").addEventListener("click", () => go(index + 1))
addEventListener("keydown", (e) => {
  if (e.target.closest("input, textarea, select, [role=tab], [role=slider], .s-track, #deckPlayer button")) return
  if (["ArrowRight", "PageDown", " "].includes(e.key)) { e.preventDefault(); go(index + 1) }
  else if (["ArrowLeft", "PageUp"].includes(e.key)) { e.preventDefault(); go(index - 1) }
  else if (e.key === "Home") go(0)
  else if (e.key === "End") go(total - 1)
  else if (e.key.toLowerCase() === "f" || e.key.toLowerCase() === "а") toggleFull()
})
// свайп
let sx = 0, sy = 0
deck.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY }, { passive: true })
deck.addEventListener("touchend", (e) => {
  const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(index + (dx < 0 ? 1 : -1))
})

/* ---------- Полный экран */
function toggleFull() {
  if (document.fullscreenElement) document.exitFullscreen?.()
  else document.documentElement.requestFullscreen?.().catch(() => {})
}
$("#deckFull").addEventListener("click", toggleFull)

/* ---------- Старт: слайд из адреса (#5) */
const start = Math.max(1, Math.min(total, parseInt(location.hash.slice(1), 10) || 1)) - 1
index = -1
show(start)
fit()
