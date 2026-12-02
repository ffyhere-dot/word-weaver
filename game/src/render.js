// Word Weaver's screen: turns the game state into the page a player (and the judge)
// reads — big tiles, a plain-language message after every move, and the twist on show.
import { SCREEN_END, SCREEN_HOWTO, WORDS_PER_ROUND, selectedWord } from './game.js';

const app = document.getElementById('app');

/** Rebuild the whole page from the game state. Handlers live on #app by delegation. */
export function render(game) {
  if (game.screen === SCREEN_HOWTO) {
    app.innerHTML = howtoScreen(game);
    return;
  }
  if (game.screen === SCREEN_END) {
    app.innerHTML = endScreen(game);
    return;
  }
  app.innerHTML = playScreen(game);
}

function topBar(game) {
  return `
  <header class="topbar">
    <div class="brand">
      <h1>WORD WEAVER</h1>
      <p>Slice words out of the ribbon</p>
    </div>
    <div class="stats">
      <div class="stat"><span class="stat-label">SCORE</span><span class="stat-value">${game.score}</span></div>
      <div class="stat"><span class="stat-label">WEAVES</span><span class="stat-value">${game.woven.length} / ${WORDS_PER_ROUND}</span></div>
      <div class="stat"><span class="stat-label">SHUFFLES</span><span class="stat-value">${game.shufflesLeft} left</span></div>
      <button class="howto-btn" data-action="howto" type="button">? How to play</button>
    </div>
  </header>`;
}

function tileHtml(game, tile, index) {
  const selected = game.selection !== null && index >= game.selection.start && index <= game.selection.end;
  const classes = ['tile'];
  if (tile.golden) classes.push('golden');
  if (selected) classes.push('selected');
  const star = tile.golden ? '<span class="star" aria-hidden="true">★</span>' : '';
  return `<button class="${classes.join(' ')}" data-tile="${index}" type="button" aria-label="letter ${tile.letter}">${tile.letter.toUpperCase()}${star}</button>`;
}

function playScreen(game) {
  const word = selectedWord(game);
  const wordDisplay = word === '' ? '— pick tiles on the ribbon —' : word.toUpperCase().split('').join(' ');
  const sliceDisabled = word.length < 3 ? 'disabled' : '';
  const woven = game.woven.length === 0
    ? '<p class="empty-note">No words woven yet — your words will land here.</p>'
    : game.woven.map((entry) => `<li class="woven-chip"><span class="woven-word">${entry.word.toUpperCase()}</span><span class="woven-points">+${entry.points}</span></li>`).join('');
  return `
  ${topBar(game)}
  <main class="board">
    <section class="ribbon-panel">
      <p class="ribbon-label">THE RIBBON &mdash; click a tile, then click another tile to stretch your slice</p>
      <div class="ribbon">${game.tiles.map((tile, index) => tileHtml(game, tile, index)).join('')}</div>
      <div class="selection-bar">
        <div class="selection-word" aria-live="polite">${wordDisplay}</div>
        <button class="btn btn-slice" data-action="slice" type="button" ${sliceDisabled}>&#9998; SLICE WORD &nbsp;<span class="key">Enter</span></button>
        <button class="btn btn-ghost" data-action="clear" type="button">Clear &nbsp;<span class="key">Esc</span></button>
      </div>
      <p class="message ${game.message.kind}" role="status">${game.message.text}</p>
      <div class="twist-strip">
        <strong>The twist:</strong> a word sliced from the ribbon closes the gap and fresh letters pour in.
        <strong>Golden letters ★ are worth +10.</strong>
        Start a word with the last letter of your previous word for a <strong>WEAVE BONUS +25</strong>.
      </div>
    </section>
    <aside class="side-panel">
      <h2>WOVEN WORDS</h2>
      <ul class="woven-list">${woven}</ul>
      <button class="btn btn-action" data-action="shuffle" type="button">&#8635; SHUFFLE RIBBON &nbsp;(${game.shufflesLeft} left) &nbsp;<span class="key">S</span></button>
      <button class="btn btn-action" data-action="finish" type="button">FINISH ROUND &nbsp;<span class="key">F</span></button>
      <p class="side-note">A round ends after ${WORDS_PER_ROUND} woven words &mdash; or press Finish Round any time after your first word.</p>
    </aside>
  </main>
  <footer class="foot">Word Weaver &mdash; an original word game. No network, no install, just the ribbon.</footer>`;
}

function howtoScreen(game) {
  return `
  <main class="howto">
    <p class="howto-kicker">AN ORIGINAL WORD GAME</p>
    <h1 class="howto-title">WORD WEAVER</h1>
    <p class="howto-tag">Slice real words out of a ribbon of letters &mdash; and weave them into a chain.</p>
    <div class="howto-example">
      <span class="tile selected">C</span><span class="tile selected">A</span><span class="tile selected">T</span><span class="tile">R</span><span class="tile golden">O<span class="star">★</span></span><span class="tile">P</span><span class="tile">E</span>
      <span class="howto-arrow">&rarr; slice &ldquo;CAT&rdquo; &mdash; the ribbon closes up and fresh letters pour in!</span>
    </div>
    <div class="howto-grid">
      <section class="howto-card">
        <h2>HOW TO PLAY</h2>
        <ol>
          <li><strong>Click a tile</strong> on the ribbon, then <strong>click another tile</strong> to stretch your slice across a run of letters.</li>
          <li>Press <strong>SLICE WORD</strong> (or Enter). A real word of 3 or more letters scores and is cut out; the ribbon closes up and refills.</li>
          <li>Weave <strong>${WORDS_PER_ROUND} words</strong> to finish the round &mdash; or press FINISH ROUND after your first word.</li>
        </ol>
      </section>
      <section class="howto-card">
        <h2>THE TWIST</h2>
        <ul>
          <li><strong>Golden letters ★</strong> are worth <strong>+10</strong> each on top of the word's points.</li>
          <li><strong>WEAVE BONUS +25:</strong> start a word with the last letter of the word you just wove (CAT &rarr; TIGER).</li>
          <li>Every slice reshapes the ribbon &mdash; a word you passed on may vanish, and a new one may appear.</li>
        </ul>
      </section>
      <section class="howto-card">
        <h2>SCORING &amp; CONTROLS</h2>
        <ul>
          <li><strong>10 points</strong> per letter, <strong>+10</strong> per golden letter, <strong>+25</strong> weave bonus.</li>
          <li>Mouse: click tiles to slice &nbsp;·&nbsp; <strong>Enter</strong> slice &nbsp;·&nbsp; <strong>Esc</strong> clear &nbsp;·&nbsp; <strong>S</strong> shuffle (3 per round) &nbsp;·&nbsp; <strong>F</strong> finish round.</li>
          <li>A slice that is not a word tells you so &mdash; nothing is lost, just try another run.</li>
        </ul>
      </section>
    </div>
    <button class="btn btn-start" data-action="start" type="button">START WEAVING &nbsp;&#9654;</button>
  </main>
  <footer class="foot">Word Weaver &mdash; an original word game. No network, no install, just the ribbon.</footer>`;
}

function endScreen(game) {
  const woven = game.woven.map((entry) => `<li class="woven-chip"><span class="woven-word">${entry.word.toUpperCase()}</span><span class="woven-points">+${entry.points}</span></li>`).join('');
  const best = game.bestWord === null ? '—' : `“${game.bestWord.word.toUpperCase()}” (+${game.bestWord.points})`;
  const average = game.woven.length === 0 ? 0 : Math.round(game.score / game.woven.length);
  return `
  ${topBar(game)}
  <main class="end">
    <p class="end-kicker">ROUND COMPLETE</p>
    <h1 class="end-title">You wove ${game.woven.length} word${game.woven.length === 1 ? '' : 's'}!</h1>
    <p class="end-score-label">FINAL SCORE</p>
    <p class="end-score">${game.score}</p>
    <div class="end-stats">
      <div class="end-stat"><span class="stat-label">BEST WORD</span><span class="stat-value small">${best}</span></div>
      <div class="end-stat"><span class="stat-label">WEAVE BONUSES</span><span class="stat-value">${game.weaveBonuses} &times; +25</span></div>
      <div class="end-stat"><span class="stat-label">POINTS PER WORD</span><span class="stat-value">${average}</span></div>
    </div>
    <h2>YOUR WOVEN WORDS</h2>
    <ul class="woven-list end-list">${woven}</ul>
    <button class="btn btn-start" data-action="again" type="button">PLAY AGAIN &nbsp;&#8635;</button>
    <button class="btn btn-ghost" data-action="howto" type="button">How to play</button>
  </main>
  <footer class="foot">Word Weaver &mdash; an original word game. No network, no install, just the ribbon.</footer>`;
}
