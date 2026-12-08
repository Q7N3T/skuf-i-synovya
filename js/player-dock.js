// Controls shared by the floating karaoke and Skuf FM players.
export function addDockControls(root, close) {
  const toolbar = document.createElement("div")
  toolbar.className = "anketa__toolbar"
  const grip = document.createElement("span")
  grip.className = "anketa__grip"
  grip.title = "Перетащить плеер"
  grip.setAttribute("aria-hidden", "true")
  const dismiss = document.createElement("button")
  dismiss.type = "button"
  dismiss.className = "anketa__dismiss"
  dismiss.setAttribute("aria-label", "Закрыть плеер")
  dismiss.addEventListener("click", close)
  toolbar.append(grip, dismiss)
  root.prepend(toolbar)

  let drag = null
  let position = null
  function move(x, y) {
    const limit = (value, size, viewport) => Math.min(Math.max(8, value), Math.max(8, viewport - size - 8))
    position = { x: limit(x, root.offsetWidth, window.innerWidth), y: limit(y, root.offsetHeight, window.innerHeight) }
    root.style.left = `${position.x}px`
    root.style.top = `${position.y}px`
    root.style.bottom = "auto"
  }
  grip.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || drag) return
    const rect = root.getBoundingClientRect()
    drag = { id: event.pointerId, x: event.clientX - rect.left, y: event.clientY - rect.top }
    grip.setPointerCapture(event.pointerId)
  })
  grip.addEventListener("pointermove", (event) => {
    if (drag?.id === event.pointerId) move(event.clientX - drag.x, event.clientY - drag.y)
  })
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) {
    grip.addEventListener(type, (event) => { if (drag?.id === event.pointerId) drag = null })
  }
  window.addEventListener("resize", () => {
    if (position && root.classList.contains("anketa__player") && !root.hidden) move(position.x, position.y)
  })
  return {
    dismiss,
    reset() {
      drag = position = null
      root.style.removeProperty("left")
      root.style.removeProperty("top")
      root.style.removeProperty("bottom")
    },
  }
}
