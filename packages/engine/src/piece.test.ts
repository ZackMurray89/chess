import { describe, expect, it } from "vitest";
import { charToPiece, oppositeColor, pieceToChar } from "./piece";

describe("pieces", () => {
  it("round-trips every piece character", () => {
    for (const char of "PNBRQKpnbrqk") {
      const piece = charToPiece(char);
      expect(piece).not.toBeNull();
      expect(pieceToChar(piece as NonNullable<typeof piece>)).toBe(char);
    }
  });

  it("uses uppercase for white and lowercase for black", () => {
    expect(charToPiece("K")).toEqual({ color: "w", type: "k" });
    expect(charToPiece("k")).toEqual({ color: "b", type: "k" });
  });

  it("rejects invalid characters", () => {
    for (const char of ["", "x", "1", "PP", " "]) {
      expect(charToPiece(char)).toBeNull();
    }
  });

  it("flips colors", () => {
    expect(oppositeColor("w")).toBe("b");
    expect(oppositeColor("b")).toBe("w");
  });
});
