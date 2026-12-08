import type { Color, Piece, PieceType } from "./types";

const PIECE_CHARS = "pnbrqk";

export function oppositeColor(color: Color): Color {
  return color === "w" ? "b" : "w";
}

/** FEN-style character: uppercase for white, lowercase for black. */
export function pieceToChar(piece: Piece): string {
  return piece.color === "w" ? piece.type.toUpperCase() : piece.type;
}

export function charToPiece(char: string): Piece | null {
  if (char.length !== 1) return null;
  const lower = char.toLowerCase();
  if (!PIECE_CHARS.includes(lower)) return null;
  return {
    color: char === lower ? "b" : "w",
    type: lower as PieceType,
  };
}
