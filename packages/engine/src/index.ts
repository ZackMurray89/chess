export {
  boardToAscii,
  createEmptyBoard,
  createInitialBoard,
  getPiece,
  setPiece,
} from "./board";

export type { FenResult, ParseResult } from "./fen";

export {
  createInitialPosition,
  INITIAL_FEN,
  parseFen,
  parseFenOrThrow,
  positionToFen,
} from "./fen";

export { charToPiece, oppositeColor, pieceToChar } from "./piece";

export {
  algebraicToSquare,
  assertSquare,
  BOARD_SIZE,
  fileOf,
  isValidSquare,
  rankOf,
  squareToAlgebraic,
  toSquare,
} from "./square";

export type {
  Board,
  Color,
  Move,
  Piece,
  PieceType,
  PromotionPieceType,
  Square,
} from "./types";
