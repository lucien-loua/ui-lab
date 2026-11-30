import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vite-plus/test";
import { Notes } from "@/components/home/notes";
import { experiments } from "@/lab/experiments";

const written = (note: string) => {
  const parts = note.split("`");
  return {
    text: parts.join(""),
    code: parts.filter((_, index) => index % 2 === 1),
    other: [],
  };
};

const rendered = (item: HTMLElement) => ({
  text: item.textContent,
  code: [...item.querySelectorAll("code")].map((code) => code.textContent),
  other: [...item.querySelectorAll(":not(p, code)")].map((node) => node.tagName),
});

const sets = experiments.map((experiment) => ({
  id: experiment.id,
  notes: [...experiment.notes, ...(experiment.browserNotes ?? [])],
}));

describe("Notes, rendered as Markdown", () => {
  it.each(sets)("$id: every note renders as written", ({ notes }) => {
    render(<Notes notes={notes} />);
    expect(screen.getAllByRole("listitem").map(rendered)).toStrictEqual(notes.map(written));
  });
});
