import { describe, expect, it } from "vitest";

import { boardToAscii } from "./board";
import {
  createInitialPosition,
  INITIAL_FEN,
  parseFen,
  parseFenOrThrow,
  positionToFen,
} from "./fen";
import { algebraicToSquare } from "./square";

const VALID_FENS = [
  INITIAL_FEN,
  "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1",
  "rnbqkbnr/pp1ppppp/8/2p5/4P3/8/PPPP1PPP/RNBQKBNR w KQkq c6 0 2",
  "r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1",
  "8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1",
  "r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1",
  "rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8",
  "r4rk1/1pp1qppp/p1np1n2/2b1p1B1/2B1P1b1/P1NP1N2/1PP1QPPP/R4RK1 w - - 0 10",
];

function errorOf(fen: string): string {
  const result = parseFen(fen);

  if (result.ok) {
    throw new Error(`Expected FEN to be rejected: ${fen}`);
  }

  return result.error;
}

describe("parseFen", () => {
  it("parses the initial position", () => {
    const position = parseFenOrThrow(INITIAL_FEN);
    expect(boardToAscii(position.board)).toBe(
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
    expect(position.turn).toBe("w");
    expect(position.castling).toEqual({
      wK: true,
      wQ: true,
      bK: true,
      bQ: true,
    });
    expect(position.enPassant).toBeNull();
    expect(position.halfmoveClock).toBe(0);
    expect(position.fullmoveNumber).toBe(1);
  });

  it("parses side to move, en passant square, and move counters", () => {
    const position = parseFenOrThrow("rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e3 0 1");
    expect(position.turn).toBe("b");
    expect(position.enPassant).toBe(algebraicToSquare("e3"));

    const later = parseFenOrThrow("rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8");
    expect(later.halfmoveClock).toBe(1);
    expect(later.fullmoveNumber).toBe(8);
  });

  it("parses partial castling rights", () => {
    const position = parseFenOrThrow("rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w Kq - 0 1");
    expect(position.castling).toEqual({
      wK: true,
      wQ: false,
      bK: false,
      bQ: true,
    });
  });

  it("tolerates surrounding whitespace", () => {
    expect(parseFen(` ${INITIAL_FEN}  `).ok).toBe(true);
  });

  it("creates the initial position", () => {
    expect(positionToFen(createInitialPosition())).toBe(INITIAL_FEN);
  });
});

describe("positionToFen", () => {
  it.each(VALID_FENS)("round-trips %s", (fen) => {
    expect(positionToFen(parseFenOrThrow(fen))).toBe(fen);
  });
});

describe("invalid FEN", () => {
  const cases = [
    { name: "an empty string", fen: "", error: "6 fields" },
    { name: "too few ranks", fen: "8/8/8/8/8/8/8 w - - 0 1", error: "8 ranks" },
    {
      name: "an invalid piece character",
      fen: "rnbqkbnr/pppppppp/9/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      error: "Invalid character",
    },
    {
      name: "consecutive digits",
      fen: "rnbqkbnr/pppppppp/44/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      error: "consecutive digits",
    },
    {
      name: "a rank with too few squares",
      fen: "rnbqkbnr/pppppppp/7/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1",
      error: "expected 8",
    },
    {
      name: "an invalid side to move",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR x KQkq - 0 1",
      error: "side to move",
    },
    {
      name: "no kings",
      fen: "8/8/8/8/8/8/8/8 w - - 0 1",
      error: "exactly one king",
    },
    {
      name: "two white kings",
      fen: "4k3/8/8/8/8/8/8/K3K3 w - - 0 1",
      error: "exactly one king",
    },
    {
      name: "a pawn on the first rank",
      fen: "4k3/8/8/8/8/8/8/P3K3 w - - 0 1",
      error: "Pawns cannot",
    },
    {
      name: "invalid castling characters",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkx - 0 1",
      error: "Invalid castling",
    },
    {
      name: "duplicate castling characters",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KK - 0 1",
      error: "Invalid castling",
    },
    {
      name: "castling without a rook",
      fen: "4k3/8/8/8/8/8/8/4K3 w K - 0 1",
      error: "original squares",
    },
    {
      name: "an en passant square on the wrong rank",
      fen: "rnbqkbnr/pppppppp/8/8/4P3/8/PPPP1PPP/RNBQKBNR b KQkq e6 0 1",
      error: "En passant",
    },
    {
      name: "an en passant square with no pawn behind it",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR b KQkq e3 0 1",
      error: "En passant",
    },
    {
      name: "a negative halfmove clock",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - -1 1",
      error: "halfmove",
    },
    {
      name: "a zero fullmove number",
      fen: "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 0",
      error: "fullmove",
    },
  ];

  it.each(cases)("rejects $name", ({ fen, error }) => {
    expect(errorOf(fen)).toContain(error);
  });
});
