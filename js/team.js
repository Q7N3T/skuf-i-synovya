import { initPlayer } from "./deck-ui.js?v=karaoke-scratch1"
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

  const karaokePlayers = new WeakMap()

  function stopKaraoke(panel) {
    const button = panel.querySelector("[data-karaoke-play]")
    if (!button) return
    const state = karaokePlayers.get(button)
    if (!state) return
    state.player?.pause()
    state.player?.hide()
    state.root.hidden = true
    button.setAttribute("aria-expanded", "false")
    button.textContent = "▶ Проиграть"
  }

  list.querySelectorAll("[data-karaoke-play]").forEach((button) => {
    const playerRoot = document.getElementById(button.getAttribute("aria-controls"))
    if (!playerRoot) return
    const { cover, ...track } = JSON.parse(button.dataset.karaokePlay)
    const panel = button.closest(".anketa")
    const state = { root: playerRoot, player: null }
    karaokePlayers.set(button, state)
    button.hidden = false
    button.addEventListener("click", () => {
      if (!playerRoot.hidden) {
        stopKaraoke(panel)
      } else {
        playerRoot.hidden = false
        if (!state.player) {
          state.player = initPlayer(playerRoot, [track], { scratch: true })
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
        state.player.show()
        state.player.select(0)
        button.setAttribute("aria-expanded", "true")
        button.textContent = "■ Закрыть плеер"
      }
      window.ScrollTrigger?.refresh()
    })
  })

  async function close(it, { focus = true, instant = false } = {}) {
    const { btn, panel } = parts(it)
    btn.setAttribute("aria-expanded", "false")
    it.classList.remove("is-open")
    if (!instant) await animateHeight(panel, panel.offsetHeight, 0)
    panel.hidden = true
    stopKaraoke(panel)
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
    if (e.key !== "Escape" || !open) return
    if ([...document.querySelectorAll("ui-dialog")].some((d) => d.open)) return
    e.preventDefault(); run(() => close(open))
  }, true)

  /* ---------- чекбокс «Звук при входе друга» — та же логика, что у старого переключателя */
  const check = document.getElementById("soundCheck")
  if (check) {
    check.checked = sound.enabled
    check.addEventListener("change", () => { sound.enabled = check.checked; if (check.checked) sound.uhOh() })
  }
  root.classList.add("team-ready")
}
