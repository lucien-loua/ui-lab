import { Markdown } from "@tanstack/markdown/react";
import type { MarkdownComponentProps } from "@tanstack/markdown/react";

const NoteParagraph = (props: MarkdownComponentProps<"p">) => (
  <p {...props} className="max-w-prose" />
);

const NoteCode = (props: MarkdownComponentProps<"code">) => (
  <code
    {...props}
    dir="ltr"
    className="bg-muted box-decoration-clone px-1 py-0.5 font-mono text-xs text-foreground"
  />
);

const components = { p: NoteParagraph, code: NoteCode };

const Notes = ({ notes }: { notes: string[] }) => (
  <ul className="flex flex-1 flex-col divide-y min-[1920px]:flex-none min-[1920px]:border-b">
    {notes.map((note) => (
      <li
        key={note}
        className="flex flex-1 items-center px-6 py-5 text-sm text-muted-foreground lg:px-12"
      >
        <Markdown components={components}>{note}</Markdown>
      </li>
    ))}
  </ul>
);

export { Notes };
