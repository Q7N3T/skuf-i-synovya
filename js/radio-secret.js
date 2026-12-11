const deck = document.getElementById('radioPlayer')
const caption = document.getElementById('radio-secret')
let taps = 0, last = 0, origin, found = false

deck.addEventListener('pointerdown', event => {
  origin = event.target.closest('.pl-disc') && event.isPrimary && event.button === 0
    ? [event.clientX, event.clientY] : null
}, true)
deck.addEventListener('pointercancel', () => { origin = null })
deck.addEventListener('pointerup', event => {
  if (!origin || found) return
  const distance = Math.hypot(event.clientX - origin[0], event.clientY - origin[1])
  origin = null
  if (distance > 8) { taps = 0; return }
  const now = performance.now()
  taps = now - last < 1500 ? taps + 1 : 1
  last = now
  if (taps < 3) return
  found = true
  caption.hidden = false
  const line = 'Если вы это нашли – молодцы. Баллы всё равно надо заработать.'
  caption.textContent = 'Для тех, кто слушал · ' + line
  if (!('speechSynthesis' in window)) return
  const voice = speechSynthesis.getVoices().find(voice => voice.lang.toLowerCase().startsWith('ru'))
  if (!voice) return
  const message = new SpeechSynthesisUtterance(line)
  message.voice = voice
  message.lang = voice.lang
  speechSynthesis.speak(message)
})
