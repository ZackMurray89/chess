import type { Square } from "./types";

export const BOARD_SIZE: number = 64;
export const FILE_NAMES: string = "abcdefgh";
export const RANK_NAMES: string = "12345678";

function isValidCoordinate(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value <= 7;
}

export function isValidSquare(value: number): boolean {
  return Number.isInteger(value) && value >= 0 && value < BOARD_SIZE;
}

export function assertSquare(value: number): void {
  if (!isValidSquare(value)) {
    throw new RangeError(`Invalid Square: ${value}`);
  }
}

/** File index 0-7 (a-h). */
export function fileOf(square: Square): number {
  assertSquare(square);
  return square & 7;
}

/** Rank index 0-7 (1-8). */
export function rankOf(square: Square): number {
  assertSquare(square);
  return square >> 3;
}

export function toSquare(file: number, rank: number): Square {
  if (!isValidCoordinate(file) || !isValidCoordinate(rank)) {
    throw new RangeError(`Invalid file/rank: ${file}, ${rank}`);
  }
  return rank * 8 + file;
}

export function squareToAlgebraic(square: Square): string {
  assertSquare(square);
  return `${FILE_NAMES.charAt(square & 7)}${RANK_NAMES.charAt(square >> 3)}`;
}

/** Returns null when the name is not a valid lowercase square like "e4". */
export function algebraicToSquare(name: string): Square | null {
  if (name.length !== 2) return null;
  const file = FILE_NAMES.indexOf(name.charAt(0));
  const rank = RANK_NAMES.indexOf(name.charAt(1));
  if (file === -1 || rank === -1) return null;
  return toSquare(file, rank);
}
