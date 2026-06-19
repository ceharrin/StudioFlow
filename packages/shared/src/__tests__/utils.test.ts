import { describe, it, expect } from "vitest"
import { slugify } from "../utils"

describe("slugify", () => {
  it("lowercases the input", () => {
    expect(slugify("Harmony Piano Studio")).toMatch(/^harmony-piano-studio/)
  })

  it("replaces spaces with hyphens", () => {
    expect(slugify("my studio")).toMatch(/^my-studio/)
  })

  it("replaces multiple spaces with a single hyphen", () => {
    expect(slugify("my  studio")).toMatch(/^my-studio/)
  })

  it("strips leading and trailing hyphens", () => {
    expect(slugify("  studio  ")).toMatch(/^studio/)
  })

  it("removes special characters", () => {
    expect(slugify("Jane's Studio!")).toMatch(/^janes-studio/)
  })

  it("falls back to 'my-studio' for empty input", () => {
    expect(slugify("")).toMatch(/^my-studio/)
  })

  it("falls back to 'my-studio' for whitespace-only input", () => {
    expect(slugify("   ")).toMatch(/^my-studio/)
  })

  it("appends a 4-character random suffix", () => {
    const result = slugify("test studio")
    const parts = result.split("-")
    const suffix = parts[parts.length - 1]
    expect(suffix).toHaveLength(4)
    expect(suffix).toMatch(/^[a-z0-9]{4}$/)
  })

  it("generates unique slugs on repeated calls", () => {
    const a = slugify("My Studio")
    const b = slugify("My Studio")
    expect(a).not.toBe(b)
  })

  it("handles numbers in the name", () => {
    expect(slugify("Studio 42")).toMatch(/^studio-42/)
  })
})
