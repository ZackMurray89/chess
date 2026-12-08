export type Color = "w" | "b";

export type PieceType = "p" | "n" | "b" | "r" | "q" | "k";

export type PromotionPieceType = "n" | "b" | "r" | "q";

export type Piece = {
  readonly color: Color;
  readonly type: PieceType;
};

/**
 * Board square as an integer 0-63 where a1 = 0, b1 = 1, ..., h1 = 7,
 * a2 = 8, ..., h8 = 63. File is `square & 7`, rank is `square >> 3`.
 */

export type Square = number;

export type Board = (Piece | null)[];

export type Move = {
  readonly from: Square;
  readonly to: Square;
  readonly promotion?: PromotionPieceType;
};
