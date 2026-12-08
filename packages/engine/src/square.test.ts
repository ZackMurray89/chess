import { describe, expect, it } from "vitest";
import {
  algebraicToSquare,
  fileOf,
  isValidSquare,
  rankOf,
  squareToAlgebraic,
  toSquare,
} from "./square";

describe("square indexing", () => {
  it("maps the corners to the documented indecies", () => {
    expect(algebraicToSquare("a1")).toBe(0);
    expect(algebraicToSquare("h1")).toBe(7);
    expect(algebraicToSquare("a8")).toBe(56);
    expect(algebraicToSquare("h8")).toBe(63);
  });

  it("round-trips every square through algebraic notation", () => {
    for (let square = 0; square < 64; square++) {
      expect(algebraicToSquare(squareToAlgebraic(square))).toBe(square);
    }
  });

  it("returns null for invalid algebraic names", () => {
    for (const name of ["", "a", "i1", "a9", "a0", "A1", "e44", "11"]) {
      expect(algebraicToSquare(name)).toBeNull();
    }
  });

  it("derives file and rank from squre", () => {
    const e4 = algebraicToSquare("e4");
    expect(e4).not.toBeNull();
    expect(fileOf(e4 as number)).toBe(4);
    expect(rankOf(e4 as number)).toBe(3);
    expect(toSquare(4, 3)).toBe(e4);
  });

  it("validates square", () => {
    expect(isValidSquare(0)).toBe(true);
    expect(isValidSquare(63)).toBe(true);
    expect(isValidSquare(-1)).toBe(false);
    expect(isValidSquare(64)).toBe(false);
    expect(isValidSquare(1.5)).toBe(false);
  });

  it("throws on out-of-range input", () => {
    expect(() => squareToAlgebraic(64)).toThrow(RangeError);
    expect(() => fileOf(-1)).toThrow(RangeError);
    expect(() => rankOf(1.5)).toThrow(RangeError);
    expect(() => toSquare(8, 0)).toThrow(RangeError);
    expect(() => toSquare(0, -1)).toThrow(RangeError);
  });
});
