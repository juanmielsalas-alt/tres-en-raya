const WINNING_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

const state = {
  board: Array(9).fill(null),
  gameOver: false,
  difficulty: 'easy',
  scores: { player: 0, ai: 0, draw: 0 },
};

const cells = document.querySelectorAll('.cell');
const statusEl = document.getElementById('status');
const btnReset = document.getElementById('btn-reset');
const diffBtns = document.querySelectorAll('.diff-btn');

// --- Event listeners ---

cells.forEach(cell => {
  cell.addEventListener('click', () => {
    const idx = parseInt(cell.dataset.index);
    if (state.gameOver || state.board[idx]) return;
    playerMove(idx);
  });
});

btnReset.addEventListener('click', resetGame);

diffBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    diffBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.difficulty = btn.dataset.level;
    resetGame();
  });
});

// --- Game logic ---

function playerMove(idx) {
  applyMove(idx, 'X');

  const result = checkResult(state.board);
  if (result) return endGame(result);

  statusEl.textContent = 'IA pensando…';
  setTimeout(aiMove, 300);
}

function aiMove() {
  const idx = getBestMove(state.board, state.difficulty);
  if (idx === null) return;
  applyMove(idx, 'O');

  const result = checkResult(state.board);
  if (result) return endGame(result);

  statusEl.textContent = 'Tu turno';
}

function applyMove(idx, mark) {
  state.board[idx] = mark;
  const cell = cells[idx];
  cell.textContent = mark;
  cell.classList.add('taken', mark.toLowerCase());
}

function endGame(result) {
  state.gameOver = true;

  if (result.winner === 'X') {
    statusEl.textContent = '¡Ganaste! 🎉';
    statusEl.className = 'status win';
    state.scores.player++;
    document.getElementById('score-player').textContent = state.scores.player;
    highlightWin(result.line);
  } else if (result.winner === 'O') {
    statusEl.textContent = 'Ganó la IA 🤖';
    statusEl.className = 'status lose';
    state.scores.ai++;
    document.getElementById('score-ai').textContent = state.scores.ai;
    highlightWin(result.line);
  } else {
    statusEl.textContent = 'Empate 🤝';
    statusEl.className = 'status draw';
    state.scores.draw++;
    document.getElementById('score-draw').textContent = state.scores.draw;
  }
}

function highlightWin(line) {
  if (!line) return;
  line.forEach(i => cells[i].classList.add('winning'));
}

function resetGame() {
  state.board = Array(9).fill(null);
  state.gameOver = false;
  cells.forEach(cell => {
    cell.textContent = '';
    cell.className = 'cell';
  });
  statusEl.textContent = 'Tu turno';
  statusEl.className = 'status';
}

// --- Win check ---

function checkResult(board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  if (board.every(Boolean)) return { winner: null, line: null };
  return null;
}

// --- AI ---

function getBestMove(board, difficulty) {
  const empty = board.map((v, i) => v === null ? i : null).filter(v => v !== null);
  if (!empty.length) return null;

  if (difficulty === 'easy') {
    // 30% chance of optimal, 70% random
    return Math.random() < 0.3 ? minimax(board, 'O').index : empty[Math.floor(Math.random() * empty.length)];
  }

  if (difficulty === 'medium') {
    // 70% optimal, 30% random
    return Math.random() < 0.7 ? minimax(board, 'O').index : empty[Math.floor(Math.random() * empty.length)];
  }

  // hard: always optimal
  return minimax(board, 'O').index;
}

function minimax(board, player, depth = 0, alpha = -Infinity, beta = Infinity) {
  const result = checkResult(board);
  if (result) {
    if (result.winner === 'O') return { score: 10 - depth };
    if (result.winner === 'X') return { score: depth - 10 };
    return { score: 0 };
  }

  const moves = board.map((v, i) => v === null ? i : null).filter(v => v !== null);
  let best = { score: player === 'O' ? -Infinity : Infinity, index: moves[0] };

  for (const move of moves) {
    board[move] = player;
    const result = minimax(board, player === 'O' ? 'X' : 'O', depth + 1, alpha, beta);
    board[move] = null;
    result.index = move;

    if (player === 'O') {
      if (result.score > best.score) best = result;
      alpha = Math.max(alpha, best.score);
    } else {
      if (result.score < best.score) best = result;
      beta = Math.min(beta, best.score);
    }

    if (beta <= alpha) break;
  }

  return best;
}
