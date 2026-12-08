import { pieceToChar } from "./piece";
import { assertSquare, BOARD_SIZE, toSquare } from "./square";

import type { Board, Piece, PieceType, Square } from "./types";

const BANK_RANK: readonly PieceType[] = ["r", "n", "b", "q", "k", "b", "n", "r"];

export function createEmptyBoard(): Board {
  return Array.from({ length: BOARD_SIZE }, () => null);
}

export function createInitialBoard(): Board {
  const board: (Piece | null)[] = Array.from({ length: BOARD_SIZE }, () => null);
  BANK_RANK.forEach((type, file) => {
    board[toSquare(file, 0)] = { color: "w", type };
    board[toSquare(file, 1)] = { color: "w", type: "p" };
    board[toSquare(file, 6)] = { color: "b", type: "p" };
    board[toSquare(file, 7)] = { color: "b", type };
  });

  return board;
}

export function getPiece(board: Board, square: Square): Piece | null {
  assertSquare(square);
  return board[square] ?? null;
}

/** Returns a new board with the square set; the original is never mutated. */
export function setPiece(board: Board, square: Square, piece: Piece | null): Board {
  assertSquare(square);
  const next = [...board];
  next[square] = piece;
  return next;
}

/** Renders rank 8 at the top, "." for empty squares, uppercase for white. */
export function boardToAscii(board: Board): string {
  const rows: string[] = [];
  for (let rank = 7; rank >= 0; rank--) {
    let row: string = "";
    for (let file = 0; file < 8; file++) {
      const piece = getPiece(board, toSquare(file, rank));
      row += piece ? pieceToChar(piece) : ".";
    }
    rows.push(row);
  }

  return rows.join("\n");
}
