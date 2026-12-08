import { getPiece } from "./board";
import { charToPiece, pieceToChar } from "./piece";
import {
  algebraicToSquare,
  BOARD_SIZE,
  fileOf,
  rankOf,
  squareToAlgebraic,
  toSquare,
} from "./square";

import type { Board, CastlingRights, Color, Piece, PieceType, Position, Square } from "./types";

export const INITIAL_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";

export type ParseResult<T> =
  | { readonly ok: true; readonly value: T }
  | { readonly ok: false; readonly error: string };

export type FenResult = ParseResult<Position>;

const NO_CASTLING: CastlingRights = {
  wK: false,
  wQ: false,
  bK: false,
  bQ: false,
};

const CASTLING_REQUIREMENTS = [
  {
    right: "wK",
    symbol: "K",
    color: "w",
    king: toSquare(4, 0),
    rook: toSquare(7, 0),
  },
  {
    right: "wQ",
    symbol: "Q",
    color: "w",
    king: toSquare(4, 0),
    rook: toSquare(0, 0),
  },
  {
    right: "bK",
    symbol: "k",
    color: "b",
    king: toSquare(4, 7),
    rook: toSquare(7, 7),
  },
  {
    right: "bQ",
    symbol: "q",
    color: "b",
    king: toSquare(4, 7),
    rook: toSquare(0, 7),
  },
] as const;

function succeed<T>(value: T): ParseResult<T> {
  return {
    ok: true,
    value,
  };
}

function fail(error: string): {
  readonly ok: false;
  readonly error: string;
} {
  return {
    ok: false,
    error,
  };
}

function hasPiece(board: Board, square: Square, color: Color, type: PieceType): boolean {
  const piece = getPiece(board, square);
  return piece !== null && piece.color === color && piece.type === type;
}

function parsePlacement(field: string): ParseResult<Board> {
  const ranks = field.split("/");
  if (ranks.length !== 8) {
    return fail(`Piece placement must have 8 ranks, found ${ranks.length}`);
  }

  const squares: (Piece | null)[] = Array.from({ length: BOARD_SIZE }, () => null);

  for (let index = 0; index < 8; index++) {
    const rankText = ranks[index] ?? "";
    const rank = 7 - index;
    let file = 0;
    let previousWasDigit = false;

    for (const char of rankText) {
      if (char >= "1" && char <= "8") {
        if (previousWasDigit) {
          return fail(`Rank ${rank + 1} has consecutive digits`);
        }
        file += Number(char);
        previousWasDigit = true;
        continue;
      }

      previousWasDigit = false;
      const piece = charToPiece(char);
      if (piece === null) {
        return fail(`Invalid character "${char}" in rank ${rank + 1}`);
      }
      if (file > 7) {
        return fail(`Rank ${rank + 1} has more than 8 squares`);
      }
      squares[toSquare(file, rank)] = piece;
      file++;
    }

    if (file !== 8) {
      return fail(`Rank ${rank + 1} describes ${file} squares, expected 8`);
    }
  }

  return succeed(squares);
}

function validatePieces(board: Board): string | null {
  let whiteKings = 0;
  let blackKings = 0;

  for (let square = 0; square < BOARD_SIZE; square++) {
    const piece = board[square];
    if (!piece) continue;

    if (piece.type === "k") {
      if (piece.color === "w") whiteKings++;
      else blackKings++;
    }

    if (piece.type === "p") {
      const rank = rankOf(square);
      if (rank === 0 || rank === 7) {
        return "Pawns cannot be on the first or eighth rank";
      }
    }
  }

  if (whiteKings !== 1 || blackKings !== 1) {
    return "Each side must have exactly one king";
  }

  return null;
}

function parseCastling(field: string, board: Board): ParseResult<CastlingRights> {
  if (field === "-") {
    return succeed(NO_CASTLING);
  }
  if (!/^[KQkq]{1,4}$/.test(field) || new Set(field).size !== field.length) {
    return fail(`Invalid castling rights "${field}"`);
  }

  const rights: CastlingRights = {
    wK: field.includes("K"),
    wQ: field.includes("Q"),
    bK: field.includes("k"),
    bQ: field.includes("q"),
  };

  for (const requirement of CASTLING_REQUIREMENTS) {
    if (!rights[requirement.right]) continue;

    const kingInPlace = hasPiece(board, requirement.king, requirement.color, "k");
    const rookInPlace = hasPiece(board, requirement.rook, requirement.color, "r");

    if (!kingInPlace || !rookInPlace) {
      return fail(
        `Castling right "${requirement.symbol}" requires the king and rook on their original squares`,
      );
    }
  }

  return succeed(rights);
}

function parseEnPassant(field: string, turn: Color, board: Board): ParseResult<Square | null> {
  if (field === "-") {
    return succeed(null);
  }

  const square = algebraicToSquare(field);

  if (square === null) {
    return fail(`Invalid en passant square "${field}"`);
  }

  const whiteToMove = turn === "w";

  if (rankOf(square) !== (whiteToMove ? 5 : 2)) {
    return fail(`En passant square "${field}" is on the wrong rank for the side to move`);
  }

  const file = fileOf(square);
  const pawnSquare = toSquare(file, whiteToMove ? 4 : 3);
  const originSquare = toSquare(file, whiteToMove ? 6 : 1);
  const pawnColor: Color = whiteToMove ? "b" : "w";

  const consistent =
    getPiece(board, square) === null &&
    getPiece(board, originSquare) === null &&
    hasPiece(board, pawnSquare, pawnColor, "p");

  if (!consistent) {
    return fail(`En passant square "${field}" is inconsistent with the piece placement`);
  }

  return succeed(square);
}

function parseCounter(field: string, name: string, minimum: number): ParseResult<number> {
  if (!/^\d+$/.test(field)) {
    return fail(`Invalid ${name} "${field}"`);
  }

  const value = Number(field);
  if (!Number.isSafeInteger(value) || value < minimum) {
    return fail(`Invalid ${name} "${field}"`);
  }

  return succeed(value);
}

export function parseFen(fen: string): FenResult {
  const fields = fen.trim().split(/\s+/);
  if (fields.length !== 6) {
    return fail(`FEN must have 6 fields, found ${fields.length}`);
  }

  const [
    placementField = "",
    turnField = "",
    castlingField = "",
    enPassantField = "",
    halfmoveField = "",
    fullmoveField = "",
  ] = fields;

  const board = parsePlacement(placementField);
  if (!board.ok) return board;

  const pieceError = validatePieces(board.value);
  if (pieceError !== null) return fail(pieceError);

  const turn: Color | null = turnField === "w" ? "w" : turnField === "b" ? "b" : null;
  if (turn === null) {
    return fail(`Invalid side to move "${turnField}"`);
  }

  const castling = parseCastling(castlingField, board.value);
  if (!castling.ok) return castling;

  const enPassant = parseEnPassant(enPassantField, turn, board.value);
  if (!enPassant.ok) return enPassant;

  const halfmoveClock = parseCounter(halfmoveField, "halfmove clock", 0);
  if (!halfmoveClock.ok) return halfmoveClock;

  const fullmoveNumber = parseCounter(fullmoveField, "fullmove number", 1);
  if (!fullmoveNumber.ok) return fullmoveNumber;

  return succeed({
    board: board.value,
    turn,
    castling: castling.value,
    enPassant: enPassant.value,
    halfmoveClock: halfmoveClock.value,
    fullmoveNumber: fullmoveNumber.value,
  });
}

/** For trusted input such as tests and constants. Throws on invalid FEN. */
export function parseFenOrThrow(fen: string): Position {
  const result = parseFen(fen);
  if (!result.ok) {
    throw new Error(`Invalid FEN: ${result.error}`);
  }

  return result.value;
}

export function positionToFen(position: Position): string {
  const ranks: string[] = [];

  for (let rank = 7; rank >= 0; rank--) {
    let text: string = "";
    let empty: number = 0;

    for (let file = 0; file < 8; file++) {
      const piece = getPiece(position.board, toSquare(file, rank));
      if (piece === null) {
        empty++;
        continue;
      }
      if (empty > 0) {
        text += String(empty);
        empty = 0;
      }
      text += pieceToChar(piece);
    }
    if (empty > 0) {
      text += String(empty);
    }
    ranks.push(text);
  }

  const castling =
    CASTLING_REQUIREMENTS.filter((requirement) => position.castling[requirement.right])
      .map((requirement) => requirement.symbol)
      .join("") || "-";
  const enPassant = position.enPassant === null ? "-" : squareToAlgebraic(position.enPassant);

  return [
    ranks.join("/"),
    position.turn,
    castling,
    enPassant,
    String(position.halfmoveClock),
    String(position.fullmoveNumber),
  ].join(" ");
}

export function createInitialPosition(): Position {
  return parseFenOrThrow(INITIAL_FEN);
}
