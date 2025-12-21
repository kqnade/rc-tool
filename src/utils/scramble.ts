type Move = "U" | "D" | "L" | "R" | "F" | "B";
type Modifier = "" | "'" | "2";

const MOVES: Move[] = ["U", "D", "L", "R", "F", "B"];
const MODIFIERS: Modifier[] = ["", "'", "2"];

const OPPOSITES: Record<Move, Move> = {
  U: "D", D: "U",
  L: "R", R: "L",
  F: "B", B: "F",
};

export const generateScramble = (length: number = 20): string => {
  const scramble: string[] = [];
  const moves: Move[] = [];

  while (scramble.length < length) {
    const move = MOVES[Math.floor(Math.random() * MOVES.length)];
    const modifier = MODIFIERS[Math.floor(Math.random() * MODIFIERS.length)];

    if (isValidMove(move, moves)) {
      scramble.push(`${move}${modifier}`);
      moves.push(move);
    }
  }

  return scramble.join(" ");
};

const isValidMove = (move: Move, history: Move[]): boolean => {
  const lastMove = history[history.length - 1];
  const secondLastMove = history[history.length - 2];

  if (move === lastMove) return false;
  if (secondLastMove && OPPOSITES[lastMove] === secondLastMove) {
    if (move === secondLastMove) return false;
  }

  return true;
};
