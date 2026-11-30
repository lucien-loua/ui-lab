import { Markdown } from "@tanstack/markdown/react";
import { prose } from "@/components/prose";

const Notes = ({ notes }: { notes: string[] }) => (
  <ul className="flex flex-1 flex-col divide-y">
    {notes.map((note) => (
      <li
        key={note}
        className="flex flex-1 items-center px-6 py-5 min-[1920px]:flex-none text-sm text-muted-foreground lg:px-12"
      >
        <Markdown components={prose}>{note}</Markdown>
      </li>
    ))}
  </ul>
);

export { Notes };
