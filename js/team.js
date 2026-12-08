import { initPlayer } from "./deck-ui.js?v=fm-dock2"
import { addDockControls } from "./player-dock.js?v=1"
// «Наши бати» — «Топ-5 друзей» 2007 года.
// Карточка открывает анкету (одна за раз): на десктопе — широкой панелью под рядом карточек, на телефоне — под своей карточкой.
// Звук «о-оу» — при раскрытии анкеты, если включён.
// Разметку собирает tools/build-data.py из data/team.json; без JS все анкеты открыты.
import { sound } from "./modules/utils.js?v=202611241505"
import { getLenis } from "./modules/smooth.js?v=202611241505"

const list = document.getElementById("teamList")
if (list) {
  const root = document.documentElement
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches
  const items = [...list.querySelectorAll(".bati__item")]
  const DUR = reduce ? 0 : 300
  let busy = false
  let open = null // текущий .bati__item

  list.classList.add("is-js")
  items.forEach((it) => { it.querySelector(".anketa").hidden = true })

  const parts = (it) => ({ btn: it.querySelector(".buddy__open"), panel: it.querySelector(".anketa") })

  function animateHeight(el, from, to) {
    if (!DUR || !el.animate) return Promise.resolve()
    el.style.overflow = "clip"
    return el.animate([{ height: from + "px", opacity: from ? 1 : 0.4 }, { height: to + "px", opacity: to ? 1 : 0.4 }],
      { duration: DUR, easing: "cubic-bezier(.2,.7,.2,1)" }).finished.then(() => { el.style.overflow = "" })
  }

  let activeKaraoke = null

  function stopKaraoke(state, returnFocus = false) {
    state.player.hide()
    state.root.hidden = true
    state.dock.reset()
    state.button.setAttribute("aria-expanded", "false")
    state.button.textContent = "▶ Проиграть"
    activeKaraoke = null
    if (returnFocus) {
      const target = state.button.closest(".anketa").hidden
        ? state.button.closest(".bati__item").querySelector(".buddy__open")
        : state.button
      target.focus({ preventScroll: true })
    }
  }

  list.querySelectorAll("[data-karaoke-play]").forEach((button) => {
    const playerRoot = document.getElementById(button.getAttribute("aria-controls"))
    if (!playerRoot) return
    const { cover, ...track } = JSON.parse(button.dataset.karaokePlay)
    playerRoot.setAttribute("role", "region")
    playerRoot.setAttribute("aria-label", `Плеер — ${track.title}`)
    document.body.append(playerRoot)

    const state = { root: playerRoot, button, player: null }
    button.hidden = false
    button.addEventListener("click", () => {
      if (activeKaraoke === state) {
        stopKaraoke(state)
        return
      }
      if (activeKaraoke) stopKaraoke(activeKaraoke)
      playerRoot.hidden = false
      if (!state.player) {
        state.player = initPlayer(playerRoot, [track], { scratch: true, pulse: true })
        state.dock = addDockControls(playerRoot, () => stopKaraoke(state, true))
        if (cover) {
          const image = document.createElement("img")
          image.className = "anketa__cover"
          image.alt = "Обложка альбома"
          image.width = image.height = 144
          image.addEventListener("error", () => image.remove(), { once: true })
          image.src = cover
          playerRoot.querySelector(".pl-deck").append(image)
        }
      }
      activeKaraoke = state
      state.player.show()
      state.player.select(0)
      button.setAttribute("aria-expanded", "true")
      button.textContent = "■ Закрыть плеер"
      state.dock.dismiss.focus({ preventScroll: true })
    })
  })

  document.addEventListener("pl:play", (event) => {
    if (activeKaraoke && event.target !== activeKaraoke.root) stopKaraoke(activeKaraoke)
  })

  async function close(it, { focus = true, instant = false } = {}) {
    const { btn, panel } = parts(it)
    btn.setAttribute("aria-expanded", "false")
    it.classList.remove("is-open")
    if (!instant) await animateHeight(panel, panel.offsetHeight, 0)
    panel.hidden = true
    if (open === it) { open = null; list.classList.remove("has-open") }
    if (focus) btn.focus({ preventScroll: true })
  }

  async function show(it) {
    if (open && open !== it) close(open, { focus: false, instant: true })
    const { btn, panel } = parts(it)
    open = it
    btn.setAttribute("aria-expanded", "true")
    it.classList.add("is-open")
    list.classList.add("has-open")
    panel.hidden = false
    sound.uhOh() // «о-оу» — только если звук включён
    await animateHeight(panel, 0, panel.offsetHeight)
    panel.focus({ preventScroll: true })
    // анкета целиком в поле зрения
    const r = panel.getBoundingClientRect()
    if (r.bottom > innerHeight || r.top < 0) {
      const lenis = getLenis()
      const y = scrollY + r.top - Math.max(80, (innerHeight - r.height) / 2)
      if (lenis?.scrollTo) lenis.scrollTo(y, { duration: reduce ? 0 : 0.8 }); else scrollTo({ top: y, behavior: reduce ? "auto" : "smooth" })
    }
    window.ScrollTrigger?.refresh()
  }

  async function run(action) {
    if (busy) return
    busy = true
    try { await action() } finally { busy = false }
  }
  items.forEach((it) => {
    const { btn, panel } = parts(it)
    btn.addEventListener("click", () => run(() => open === it ? close(it) : show(it)))
    panel.querySelector("[data-close-anketa]")?.addEventListener("click", () => run(() => close(it)))
  })
  // перехват на погружении: пока открыто окно брони или меню, Esc закрывает их, а не анкету
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return
    if ([...document.querySelectorAll("ui-dialog")].some((d) => d.open)) return
    if (activeKaraoke?.root.contains(document.activeElement)) {
      e.preventDefault()
      stopKaraoke(activeKaraoke, true)
    } else if (open && !document.activeElement?.closest(".anketa__player")) {
      e.preventDefault()
      run(() => close(open))
    }
  }, true)

  /* ---------- чекбокс «Звук при входе друга» — та же логика, что у старого переключателя */
  const check = document.getElementById("soundCheck")
  if (check) {
    check.checked = sound.enabled
    check.addEventListener("change", () => { sound.enabled = check.checked; if (check.checked) sound.uhOh() })
  }
  root.classList.add("team-ready")
}
