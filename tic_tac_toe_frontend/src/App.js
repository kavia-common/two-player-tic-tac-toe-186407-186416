import React, { useEffect, useMemo, useState } from 'react';
import './App.css';

/**
 * Theme palette based on the provided style guide.
 * primary #3b82f6, secondary #64748b, success #06b6d4, error #EF4444,
 * background #f9fafb, surface #ffffff, text #111827
 */
const theme = {
  primary: '#3b82f6',
  secondary: '#64748b',
  success: '#06b6d4',
  error: '#EF4444',
  background: '#f9fafb',
  surface: '#ffffff',
  text: '#111827',
};

// PUBLIC_INTERFACE
function App() {
  /**
   * This component renders a complete, centered Tic Tac Toe experience:
   * - 3x3 interactive board
   * - Local two-player alternating turns (X then O)
   * - Win detection (rows, columns, diagonals) and draw detection
   * - Status message for current player or result
   * - Restart button to reset the game
   * No external APIs or env vars are used.
   */

  const [squares, setSquares] = useState(Array(9).fill(null));
  const [xIsNext, setXIsNext] = useState(true);
  const [hasStarted, setHasStarted] = useState(false);

  // Apply light theme to root element for compatibility with existing CSS variable system.
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
  }, []);

  // Determine winner and winning line
  const { winner, winningLine } = useMemo(() => calculateWinner(squares), [squares]);

  const isDraw = !winner && squares.every(Boolean);

  const currentPlayer = xIsNext ? 'X' : 'O';

  // Handle a square click
  const handleClick = (index) => {
    if (winner || squares[index]) return; // do nothing if game over or occupied
    const next = squares.slice();
    next[index] = currentPlayer;
    setSquares(next);
    setXIsNext(!xIsNext);
    setHasStarted(true);
  };

  // PUBLIC_INTERFACE
  const restart = () => {
    /** Reset the board and state to start a new game. */
    setSquares(Array(9).fill(null));
    setXIsNext(true);
    setHasStarted(false);
  };

  // Status message
  let statusMessage = '';
  let statusColor = theme.secondary;

  if (winner) {
    statusMessage = `Winner: ${winner}`;
    statusColor = theme.success;
  } else if (isDraw) {
    statusMessage = "It's a draw!";
    statusColor = theme.error;
  } else {
    statusMessage = `Current Player: ${currentPlayer}`;
    statusColor = theme.primary;
  }

  return (
    <div style={styles.app(theme)}>
      <main style={styles.main(theme)}>
        <div style={styles.card(theme)} role="region" aria-label="Tic Tac Toe Game">
          <header style={styles.header}>
            <h1 style={styles.title(theme)}>Tic Tac Toe</h1>
            <p style={styles.subtitle(theme)}>Two players. One device. May the best player win!</p>
          </header>

          <section style={styles.statusRow}>
            <span
              style={{ ...styles.status(theme), color: statusColor }}
              aria-live="polite"
              aria-atomic="true"
            >
              {statusMessage}
            </span>
            <button
              onClick={restart}
              style={styles.restartBtn(theme)}
              className="btn-restart"
              aria-label="Restart the game"
            >
              ↻ Restart
            </button>
          </section>

          <Board
            squares={squares}
            onClick={handleClick}
            winningLine={winningLine}
            theme={theme}
          />

          <footer style={styles.footer(theme)}>
            {!hasStarted ? (
              <span style={styles.hint(theme)}>Tap any cell to start. X goes first.</span>
            ) : (
              <span style={styles.hint(theme)}>Play continues until a win or draw. Good luck!</span>
            )}
          </footer>
        </div>
      </main>
    </div>
  );
}

/**
 * Board component renders a 3x3 grid of Square components.
 */
function Board({ squares, onClick, winningLine, theme }) {
  const renderSquare = (i) => {
    const isWinning = winningLine?.includes(i);
    return (
      <Square
        key={i}
        value={squares[i]}
        onClick={() => onClick(i)}
        isWinning={isWinning}
        theme={theme}
        index={i}
      />
    );
  };

  return (
    <div
      role="grid"
      aria-label="Game board"
      style={styles.board(theme)}
      className="game-board"
    >
      {[0, 1, 2].map((row) => (
        <div key={row} role="row" style={styles.row}>
          {[0, 1, 2].map((col) => renderSquare(row * 3 + col))}
        </div>
      ))}
    </div>
  );
}

/**
 * Square component represents an individual cell in the board.
 */
function Square({ value, onClick, isWinning, theme, index }) {
  const label = value ? `Cell ${index + 1}, ${value}` : `Cell ${index + 1}, empty`;

  return (
    <button
      role="gridcell"
      aria-label={label}
      aria-selected={Boolean(value)}
      onClick={onClick}
      disabled={Boolean(value)}
      style={{
        ...styles.square(theme),
        ...(isWinning ? styles.squareWinning(theme) : {}),
        ...(value === 'X' ? styles.squareX(theme) : value === 'O' ? styles.squareO(theme) : {}),
      }}
    >
      {value}
    </button>
  );
}

/**
 * Determine if there is a winner given the current board state.
 * Returns { winner: 'X' | 'O' | null, winningLine: number[] | null }
 */
function calculateWinner(squares) {
  const lines = [
    // Rows
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    // Cols
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    // Diags
    [0, 4, 8],
    [2, 4, 6],
  ];

  for (const [a, b, c] of lines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { winner: squares[a], winningLine: [a, b, c] };
    }
  }
  return { winner: null, winningLine: null };
}

// Inline styles to match the specified light theme and modern look.
const styles = {
  app: (t) => ({
    minHeight: '100vh',
    width: '100%',
    background: t.background,
    color: t.text,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
    boxSizing: 'border-box',
  }),
  main: (t) => ({
    width: '100%',
    maxWidth: 560,
  }),
  card: (t) => ({
    background: t.surface,
    borderRadius: 16,
    padding: 24,
    boxShadow:
      '0 10px 15px -3px rgba(0,0,0,0.1), 0 4px 6px -2px rgba(0,0,0,0.05)',
  }),
  header: {
    textAlign: 'center',
    marginBottom: 16,
  },
  title: (t) => ({
    margin: 0,
    fontSize: 28,
    lineHeight: 1.2,
    color: t.text,
    fontWeight: 800,
    letterSpacing: '-0.02em',
  }),
  subtitle: (t) => ({
    marginTop: 8,
    marginBottom: 0,
    fontSize: 14,
    color: t.secondary,
  }),
  statusRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    margin: '16px 0 20px',
  },
  status: (t) => ({
    fontWeight: 700,
    fontSize: 16,
  }),
  restartBtn: (t) => ({
    background: t.primary,
    color: '#ffffff',
    border: 'none',
    borderRadius: 10,
    padding: '10px 14px',
    fontWeight: 700,
    cursor: 'pointer',
    transition: 'transform .08s ease, box-shadow .2s ease, opacity .2s ease',
    boxShadow: '0 2px 6px rgba(59,130,246,0.35)',
  }),
  board: (t) => ({
    display: 'grid',
    gridTemplateRows: 'repeat(3, 1fr)',
    gap: 12,
    padding: 12,
    background:
      'linear-gradient(180deg, rgba(59,130,246,0.08), rgba(249,250,251,1))',
    borderRadius: 14,
    border: '1px solid rgba(100,116,139,0.15)',
  }),
  row: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 12,
  },
  square: (t) => ({
    width: 110,
    height: 110,
    maxWidth: '28vw',
    maxHeight: '28vw',
    minWidth: 70,
    minHeight: 70,
    background: '#ffffff',
    borderRadius: 12,
    border: '1px solid rgba(100,116,139,0.15)',
    boxShadow:
      '0 1px 2px rgba(0,0,0,0.04), 0 1px 3px rgba(0,0,0,0.08)',
    fontSize: 44,
    fontWeight: 900,
    letterSpacing: '-0.03em',
    color: t.text,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'pointer',
    transition: 'transform .08s ease, box-shadow .2s ease, opacity .2s ease',
  }),
  squareWinning: (t) => ({
    background: 'rgba(6,182,212,0.1)',
    borderColor: 'rgba(6,182,212,0.6)',
    boxShadow: '0 0 0 2px rgba(6,182,212,0.35) inset',
  }),
  squareX: (t) => ({
    color: t.primary,
  }),
  squareO: (t) => ({
    color: t.secondary,
  }),
  footer: (t) => ({
    textAlign: 'center',
    marginTop: 16,
  }),
  hint: (t) => ({
    fontSize: 13,
    color: t.secondary,
  }),
};

export default App;
