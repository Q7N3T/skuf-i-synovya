import { bank } from './game-questions.js?v=20'
import { setupQuizMedia } from './quiz-media.js?v=2'

import { setupHolidayMusic } from './holiday-music.js?v=3'
const setBackgroundQuiet = setupHolidayMusic()

const form = document.getElementById('unlock')
const input = document.getElementById('key')
const error = document.getElementById('error')
const toggle = document.getElementById('show-key')
function setVisible(visible) {
  input.type = visible ? 'text' : 'password'
  toggle.textContent = visible ? 'Скрыть' : 'Показать'
}
toggle.addEventListener('click', () => {
  if (input.disabled) return
  const { selectionStart, selectionEnd } = input
  setVisible(input.type === 'password')
  input.focus()
  input.setSelectionRange(selectionStart, selectionEnd)
})
// Some secure input fields force a Latin keyboard. Map physical keys locally.
function russianKeys(value) {
  const en = 'QWERTYUIOPASDFGHJKLZXCVBNM'
  const ru = 'ЙЦУКЕНГШЩЗФЫВАПРОЛДЯЧСМИТЬ'
  return value.normalize().replace(/[A-Za-z]/g, c => {
    const letter = ru[en.indexOf(c.toUpperCase())]
    return c === c.toUpperCase() ? letter : letter.toLowerCase()
  })
}
form.addEventListener('submit', async event => {
  event.preventDefault()
  if (input.disabled) return
  setVisible(false)
  input.disabled = true
  error.textContent = 'Проверяем пароль…'
  let rounds
  try {
    const data = Uint8Array.from(atob(bank), c => c.charCodeAt(0))
    const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(russianKeys(input.value)), 'PBKDF2', false, ['deriveKey'])
    const key = await crypto.subtle.deriveKey({ name:'PBKDF2', salt:data.slice(0,16), iterations:600000, hash:'SHA-256' }, base, { name:'AES-GCM', length:256 }, false, ['decrypt'])
    const clear = await crypto.subtle.decrypt({ name:'AES-GCM', iv:data.slice(16,28) }, key, data.slice(28))
    rounds = JSON.parse(new TextDecoder().decode(clear))
  } catch (e) {
    error.textContent = e.name === 'OperationError' ? 'Неверный пароль. Попробуй ещё раз.' : 'Не удалось открыть игру. Обнови страницу по HTTPS.'
    input.disabled = false
    input.focus()
    return
  } finally { input.value = '' }
  document.getElementById('gate').hidden = true
  const lock = document.getElementById('lock')
  lock.hidden = false
  lock.onclick = () => location.reload()
  window.addEventListener('pagehide', () => { document.body.hidden = true })
  window.addEventListener('pageshow', e => { if (e.persisted) location.reload() })
  start(rounds)
})

function start(rounds) {

const $ = id => document.getElementById(id)
const storageKey = 'skuf-bar-law-v4'
const dialog = $('question-dialog')
const media = setupQuizMedia(setBackgroundQuiet)
const count = $('team-count')
const format = new Intl.NumberFormat('ru-RU')
let state = null
let history = []
let scoreLog = []
let current = null
let timerId = 0

try {
  const saved = JSON.parse(localStorage.getItem(storageKey))
  if (saved?.state?.teams?.length >= 2 && rounds[saved.state.round]) {
    state = saved.state
    history = saved.history ?? []
    scoreLog = Array.isArray(saved.scoreLog) ? saved.scoreLog : []
  }
} catch { /* Storage is optional. */ }

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify({ state, history, scoreLog })) } catch { /* Continue in memory. */ }
}

function update(change) {
  history.push({ ...structuredClone(state), scoreLogLength: scoreLog.length })
  change()
  save()
  render()
}

function changeScore(teamIndex, score, summary) {
  const team = state.teams[teamIndex]
  const before = team.score
  team.score = score
  scoreLog.push({ team: team.name, before, after: score, summary })
}

function renderInputs(names = []) {
  $('team-inputs').replaceChildren()
  for (let i = 0; i < Number(count.value); i++) {
    const label = document.createElement('label')
    label.textContent = `Команда ${i + 1}`
    const input = document.createElement('input')
    input.name = 'team'
    input.placeholder = label.textContent
    input.maxLength = 36
    input.value = names[i] ?? ''
    label.append(input)
    $('team-inputs').append(label)
  }
}

function make(tag, label, className) {
  const el = document.createElement(tag)
  el.textContent = label
  if (className) el.className = className
  return el
}

const stage = $('stage-mode')
const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
function setStage(on) {
  document.body.classList.toggle('stage-view', on)
  stage.setAttribute('aria-pressed', String(on))
  stage.textContent = on ? 'Вернуть шапку' : 'Для зала'
}
stage.addEventListener('click', () => {
  setStage(!document.body.classList.contains('stage-view'))
  window.scrollTo({top:0, behavior:'instant'})
})
function enterRound() {
  $('round-name').focus({preventScroll:true})
  $('play').scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'})
  if (!motion.matches) Array.from($('board').children).forEach((el,i) =>
    el.animate([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],
      {duration:320, delay:i*45, fill:'backwards', easing:'cubic-bezier(.2,.8,.2,1)'}))
}
function render() {
  $('setup').hidden = Boolean(state)
  $('play').hidden = !state
  if (!state || state.finished) setStage(false)
  if (!state) return

  const round = rounds[state.round]
  $('round-number').textContent = `Тур ${state.round + 1} из ${rounds.length}`
  $('round-name').textContent = round.title
  const used = state.used.filter(id => id.startsWith(`${state.round}:`)).length
  const lastRound = state.round === rounds.length - 1
  const roundComplete = allQuestionsPlayed()
  $('play').classList.toggle('quiz-finished', state.finished)
  $('progress').textContent = `${used} из ${round.topics.length * round.values.length} сыграно`
  $('progress').style.setProperty('--played', (100 * used / (round.topics.length * round.values.length)) + '%')
  $('board').style.setProperty('--quiz-columns', round.topics.length)
  $('board').hidden = state.finished
  $('result').hidden = !state.finished
  $('turn').textContent = state.finished ? 'Игра завершена' : `Выбирает: ${state.teams[state.turn].name}`
  $('advance').hidden = state.finished || (lastRound && !roundComplete)
  $('advance').textContent = lastRound ? 'Подвести итоги' : 'Второй тур'
  $('finish-early').hidden = state.finished || (lastRound && roundComplete)
  $('undo').disabled = history.length === 0

  $('board').replaceChildren(...round.topics.map((topic, category) => {
    const column = make('section', '', 'quiz-category')
    column.dataset.symbol = String(state.round * 4 + category)
    column.append(make('h3', topic.name))
    topic.questions.forEach((question, row) => {
      const id = `${state.round}:${category}:${row}`
      const spent = state.used.includes(id)
      const value = round.values[row]
      const button = make('button', spent ? '✓' : format.format(value), 'quiz-cell')
      button.type = 'button'
      button.disabled = spent
      button.dataset.question = id
      button.setAttribute('aria-label', `${topic.name}, ${value} баллов${spent ? ', сыграно' : ''}`)
      button.addEventListener('click', () => openQuestion({ id, question, value, topic: topic.name, secret: topic.secret === row, options: topic.options?.[row] }))
      column.append(button)
    })
    return column
  }))

  $('scores').replaceChildren(...state.teams.map((team, i) => {
    const li = make('li', '')
    if (!state.finished && i === state.turn) li.setAttribute('aria-current', 'true')
    const name = make('span', team.name)
    name.title = team.name
    const points = make('strong', format.format(team.score))
    points.classList.toggle('quiz-score__negative', team.score < 0)
    li.append(name, points)
    return li
  }))

  if (state.finished) renderFinale()
}

function allQuestionsPlayed() {
  const round = rounds[state.round]
  return round.topics.every((topic, category) =>
    topic.questions.every((_, row) => state.used.includes(`${state.round}:${category}:${row}`)))
}

function renderFinale() {
  const ranking = [...state.teams].sort((a, b) => b.score - a.score)
  const winners = ranking.filter(team => team.score === ranking[0].score)
  const title = winners.length === 1 ? `Победитель – ${winners[0].name}` : `Первое место делят: ${winners.map(team => team.name).join(', ')}`
  const result = $('result')
  // Animate arrival once. Score corrections update the places without replaying the finale.
  if (!result.querySelector('.quiz-finale__title')) {
    const decor = make('div', '', 'quiz-confetti')
    decor.setAttribute('aria-hidden', 'true')
    for (let i = 0; i < 24; i++) {
      const spark = make('i', '')
      spark.style.setProperty('--x', `${(i * 13 + 4) % 100}%`)
      spark.style.setProperty('--delay', `${i % 7 * 75}ms`)
      spark.style.setProperty('--travel', `${(i % 5 - 2) * 28}px`)
      decor.append(spark)
    }
    const note = make('section', '', 'quiz-finale__note')
    const picture = make('img', '', 'quiz-finale__image')
    picture.src = 'assets/images/quiz-friendship.webp'
    picture.alt = 'Такса с красным сердцем'
    picture.width = picture.height = 144
    picture.decoding = 'async'
    const message = make('div', '')
    message.append(make('h3', 'Но всё же победила дружба!'))
    message.append(make('p', 'Поэтому просим сделать подарок всем присутствующим и поставить 5 в журнал.'))
    note.append(picture, message)
    result.replaceChildren(decor, make('p', 'Итоги игры', 'quiz-kicker mono'),
      make('h2', '', 'quiz-finale__title'), make('ol', '', 'quiz-finale__ranking'), note)
  }
  result.querySelector('.quiz-finale__title').textContent = title
  let place = 1
  const rows = ranking.map((team, i) => {
    if (i > 0 && team.score !== ranking[i - 1].score) place = i + 1
    const row = make('li', '', place === 1 ? 'quiz-finale__winner' : '')
    row.value = place
    const name = make('span', team.name)
    row.append(make('span', String(place), 'quiz-finale__place mono'), name,
      make('strong', format.format(team.score), 'mono'))
    return row
  })
  result.querySelector('.quiz-finale__ranking').replaceChildren(...rows)
}

function finishGame() {
  if (state.finished) return
  $('result').replaceChildren()
  update(() => { state.finished = true })
  $('result').focus({ preventScroll: true })
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  $('result').scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' })
}

function timerText(seconds) {
  $('timer').textContent = `0:${String(seconds).padStart(2, '0')}`
  dialog.style.setProperty('--time-left', String(seconds / rounds[state.round].time))
  dialog.classList.toggle('quiz-dialog--urgent', seconds <= 5)
}

function stopTimer() {
  clearInterval(timerId)
  timerId = 0
}

function openQuestion(question) {
  $('score-event').hidden = true
  dialog.classList.remove('quiz-dialog--urgent')
  current = { ...question, scrollTop: window.scrollY }
  $('question-meta').textContent = question.topic
  $('question-value').textContent = format.format(question.value) + ' баллов'
  $('answer').hidden = true
  $('question-choices').hidden = true
  $('question-choices').replaceChildren()
  const recipient = state.gifts?.[question.id]
  if (question.secret && recipient === undefined) {
    $('question-text').textContent = ''
    $('answer-text').textContent = ''
    $('answer-source').removeAttribute('href')
    $('quiz-media').replaceChildren()
    $('question-content').hidden = $('quiz-judge').hidden = true
    $('quiz-secret').hidden = false
    dialog.setAttribute('aria-labelledby', 'secret-title')
    const select = $('secret-team')
    select.replaceChildren(new Option('Выбери команду', ''), ...state.teams.flatMap((team, i) =>
      i === state.turn ? [] : [new Option(team.name, String(i))]))
    select.value = ''
    dialog.showModal()
    $('secret-title').focus({ preventScroll: true })
    return
  }
  showQuestion()
}

function showQuestion() {
  const question = current
  $('quiz-secret').hidden = true
  $('question-content').hidden = $('quiz-judge').hidden = false
  dialog.setAttribute('aria-labelledby', 'question-text')
  $('question-text').textContent = question.question[0]
  if (question.options) {
    const choices = $('question-choices')
    choices.replaceChildren(...question.options.items.map((text, i) => {
      const row = make('li', '', 'quiz-choice')
      const letter = make('span', 'АБВГ'[i], 'quiz-choice__letter mono')
      row.append(letter, make('span', text))
      return row
    }))
    choices.hidden = false
  }
  $('answer-text').textContent = ''
  $('answer-source').removeAttribute('href')
  $('answer-source').textContent = ''
  media.open(question.id)
  $('answer-text').hidden = $('answer-source').hidden = true
  $('wrong').textContent = 'Неверно · −' + format.format(question.value)
  $('correct').textContent = 'Верно · +' + format.format(question.value)
  $('reveal').disabled = false
  timerText(rounds[state.round].time)
  $('timer-start').textContent = 'Запустить таймер'
  $('timer-start').disabled = false
  $('skip').textContent = 'Пропустить'
  $('question-dialog').classList.remove('quiz-dialog--resolved')
  renderOptions()
  if (!dialog.open) dialog.showModal()
  $('question-content').scrollTop = 0
  $('question-text').focus({ preventScroll: true })
}

function renderOptions() {
  const tried = state.attempts[current.id] || []
  const recipient = state.gifts?.[current.id]
  const firstAnswer = recipient !== undefined && !tried.length
  const select = $('answer-team')
  select.replaceChildren(...state.teams.map((team, i) => {
    const option = new Option(tried.includes(i) ? `${team.name} · уже отвечала` : team.name, i)
    option.disabled = tried.includes(i) || (firstAnswer && i !== recipient)
    return option
  }))
  const first = state.teams.findIndex((_, i) => !tried.includes(i))
  select.value = String(firstAnswer ? recipient : tried.includes(state.turn) ? first : state.turn)
  $('correct').disabled = $('wrong').disabled = first < 0
}

function reveal() {
  const [, explanation, url, source] = current.question
  $('answer-text').textContent = explanation
  $('answer-source').href = url
  $('answer-source').textContent = source
  stopTimer()
  $('timer-start').disabled = true
  $('answer').hidden = false
  $('answer-label').textContent = 'Ответ'
  $('answer-text').hidden = $('answer-source').hidden = false
  if (!$('reveal').disabled) {
    media.reveal(current.id)
    if (current.options) {
      const correct = $('question-choices').children[current.options.correct]
      correct.classList.add('quiz-choice--correct')
      correct.append(make('span', 'Верно', 'quiz-choice__result'))
    }
    const content = $('question-content')
    const answer = $('answer')
    const belowFold = answer.getBoundingClientRect().bottom - content.getBoundingClientRect().bottom
    if (belowFold > 0) content.scrollTop += belowFold
  }
  $('reveal').disabled = true
}

function finish(team = null) {
  update(() => {
    if (team !== null) changeScore(team, state.teams[team].score + current.value, `Верно · ${current.topic}`)
    state.used.push(current.id)
    state.turn = team ?? (state.turn + 1) % state.teams.length
    delete state.attempts[current.id]
  })
  $('score-event').hidden = true
  reveal()
  if (team !== null) $('answer-label').textContent = 'Верно · ' + state.teams[team].name + ' · +' + format.format(current.value)
  $('wrong').disabled = $('correct').disabled = true
  $('question-dialog').classList.add('quiz-dialog--resolved')
  $('skip').textContent = 'К табло'
  $('skip').focus({ preventScroll: true })
}

$('secret-form').addEventListener('submit', event => {
  event.preventDefault()
  const value = $('secret-team').value
  const recipient = Number(value)
  if (!current?.secret || !value || !state.teams[recipient] || recipient === state.turn) return
  state.gifts ??= {}
  state.gifts[current.id] = recipient
  save()
  showQuestion()
})

count.addEventListener('change', () => renderInputs(new FormData($('setup-form')).getAll('team')))
$('setup-form').addEventListener('submit', event => {
  event.preventDefault()
  const names = new FormData(event.currentTarget).getAll('team')
  state = { round: 0, turn: 0, used: [], attempts: {}, finished: false,
    teams: names.map((name, i) => ({ name: name.trim() || `Команда ${i + 1}`, score: 0 })) }
  history = []
  scoreLog = []
  save()
  render()
  enterRound()
})

$('timer-start').addEventListener('click', () => {
  stopTimer()
  const duration = rounds[state.round].time
  const deadline = Date.now() + duration * 1000
  timerText(duration)
  $('timer-start').textContent = 'Перезапустить'
  timerId = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000))
    timerText(remaining)
    if (!remaining) stopTimer()
  }, 200)
})

$('wrong').addEventListener('click', () => {
  const team = Number($('answer-team').value)
  update(() => {
    changeScore(team, state.teams[team].score - current.value, `Неверно · ${current.topic}`)
    state.attempts[current.id] ??= []
    state.attempts[current.id].push(team)
  })
  renderOptions()
  const feedback = $('score-event')
  feedback.hidden = false
  feedback.textContent = state.teams[team].name + ' · −' + format.format(current.value) +
    ($('correct').disabled ? ' · Все ответили' : ' · Может ответить другая команда')
})
$('correct').addEventListener('click', () => finish(Number($('answer-team').value)))
$('reveal').addEventListener('click', reveal)
$('skip').addEventListener('click', () => {
  if (state.used.includes(current.id)) dialog.close()
  else finish()
})
$('close-question').addEventListener('click', () => dialog.close())
dialog.addEventListener('close', () => {
  media.stop()
  stopTimer()
  const justFinished = state.round === rounds.length - 1 && state.used.includes(current.id) && allQuestionsPlayed()
  if (justFinished) {
    current = null
    finishGame()
    return
  }
  const button = $('board').querySelector(`[data-question="${current.id}"]`)
  const target = button && !button.disabled ? button : $('board').querySelector('button:not(:disabled)') ?? $('advance')
  target.focus({ preventScroll: true })
  if (window.scrollY !== current.scrollTop) window.scrollTo({ top: current.scrollTop, behavior: 'instant' })
  current = null
})
$('undo').addEventListener('click', () => {
  if (!history.length) return
  const { scoreLogLength = 0, ...previous } = history.pop()
  state = previous
  scoreLog = scoreLog.slice(0, scoreLogLength)
  save()
  render()
})
$('finish-early').addEventListener('click', () => {
  if (confirm('Завершить игру и показать итоги по текущему счёту?')) finishGame()
})
$('advance').addEventListener('click', () => {
  if (state.round === rounds.length - 1) {
    finishGame()
    return
  }
  if (!allQuestionsPlayed() && !confirm('В этом туре есть несыгранные вопросы. Продолжить?')) return
  update(() => { state.round++ })
  enterRound()
  media.notice()
})
$('reset').addEventListener('click', () => {
  if (!confirm('Начать заново и обнулить счёт?')) return
  const names = state.teams.map(team => team.name)
  count.value = String(names.length)
  state = null
  history = []
  scoreLog = []
  save()
  renderInputs(names)
  render()
  count.focus()
})

const scoreEditor = $('score-editor')
const scoreTeam = $('score-team')
const scoreValue = $('score-value')
const scoreFeedback = $('score-feedback')

function renderScoreLog() {
  $('score-empty').hidden = scoreLog.length > 0
  $('score-log').replaceChildren(...scoreLog.slice().reverse().map(entry => {
    const row = make('li', '', 'score-entry')
    const delta = entry.after - entry.before
    const signedDelta = delta > 0 ? '+' + format.format(delta) : '−' + format.format(Math.abs(delta))
    row.append(make('strong', entry.team, 'score-entry__team'))
    row.append(make('span', signedDelta, delta > 0 ? 'score-entry__gain mono' : 'score-entry__loss mono'))
    row.append(make('span', entry.summary, 'score-entry__summary'))
    row.append(make('span', `${format.format(entry.before)} → ${format.format(entry.after)}`, 'score-entry__balance mono'))
    return row
  }))
}

function refreshScoreInput() {
  scoreValue.value = String(state.teams[Number(scoreTeam.value)].score)
  scoreValue.setCustomValidity('')
  scoreFeedback.textContent = ''
}

$('edit-scores').addEventListener('click', () => {
  scoreTeam.replaceChildren(...state.teams.map((team, i) => new Option(team.name, String(i))))
  scoreTeam.value = String(state.turn)
  $('score-note').value = ''
  refreshScoreInput()
  renderScoreLog()
  scoreEditor.showModal()
  scoreTeam.focus()
})
$('score-close').addEventListener('click', () => scoreEditor.close())
scoreEditor.addEventListener('close', () => $('edit-scores').focus({ preventScroll: true }))
scoreTeam.addEventListener('change', refreshScoreInput)
scoreValue.addEventListener('input', () => scoreValue.setCustomValidity(''))
$('score-form').addEventListener('submit', event => {
  event.preventDefault()
  const index = Number(scoreTeam.value)
  const team = state.teams[index]
  const next = scoreValue.valueAsNumber
  if (!Number.isSafeInteger(next) || !Number.isSafeInteger(next - team.score)) {
    scoreValue.setCustomValidity('Введи целое число баллов в допустимом диапазоне.')
    scoreValue.reportValidity()
    return
  }
  if (next === team.score) {
    scoreFeedback.textContent = 'Счёт остался прежним.'
    return
  }
  const note = $('score-note').value.trim()
  update(() => changeScore(index, next, note ? 'Ручная правка · ' + note : 'Ручная правка'))
  $('score-note').value = ''
  scoreFeedback.textContent = `${team.name}: ${format.format(next)}. Сохранено.`
  renderScoreLog()
})

renderInputs()
render()
}

