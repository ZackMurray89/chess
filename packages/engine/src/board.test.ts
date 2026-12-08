import { describe, expect, it } from "vitest";

import { boardToAscii, createEmptyBoard, createInitialBoard, getPiece, setPiece } from "./board";
import { algebraicToSquare } from "./square";

const sq = (name: string): number => {
  const square = algebraicToSquare(name);
  if (square === null) throw new Error(`bad square in test: ${name}`);
  return square;
};

describe("board", () => {
  it("creates an empty 64-square board", () => {
    const board = createEmptyBoard();
    expect(board).toHaveLength(64);
    expect(board.every((piece) => piece === null)).toBe(true);
  });

  it("creates the standard initial position", () => {
    expect(boardToAscii(createInitialBoard())).toBe(
      [
        "rnbqkbnr",
        "pppppppp",
        "........",
        "........",
        "........",
        "........",
        "PPPPPPPP",
        "RNBQKBNR",
      ].join("\n"),
    );
  });

  it("places kings and queens on the correct squares", () => {
    const board = createInitialBoard();
    expect(getPiece(board, sq("e1"))).toEqual({ color: "w", type: "k" });
    expect(getPiece(board, sq("d1"))).toEqual({ color: "w", type: "q" });
    expect(getPiece(board, sq("e8"))).toEqual({ color: "b", type: "k" });
    expect(getPiece(board, sq("d8"))).toEqual({ color: "b", type: "q" });
  });

  it("has 32 pieces in the initial position", () => {
    expect(createInitialBoard().filter((piece) => piece !== null)).toHaveLength(32);
  });

  it("sets a piece without mutation the original board", () => {
    const original = createEmptyBoard();
    const updated = setPiece(original, sq("e4"), { color: "w", type: "n" });
    expect(getPiece(original, sq("e4"))).toBeNull();
    expect(getPiece(updated, sq("e4"))).toEqual({ color: "w", type: "n" });
  });

  it("clears a square by setting null", () => {
    const board = setPiece(createInitialBoard(), sq("e2"), null);
    expect(getPiece(board, sq("e2"))).toBeNull();
  });

  it("throws on invalid squares", () => {
    const board = createEmptyBoard();
    expect(() => getPiece(board, 64)).toThrow(RangeError);
    expect(() => setPiece(board, -1, null)).toThrow(RangeError);
  });
});
