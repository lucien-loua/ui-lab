import { Tokens } from "@/components/code/code-block";
import type { Language } from "@/components/code/code-block";
import { Textarea } from "@/components/ui/textarea";

// Both layers need the same metrics, or the colors drift away from the caret.
const metrics = "col-start-1 row-start-1 p-3 font-mono text-xs break-words whitespace-pre-wrap";

// A textarea can't color its text, so a highlighted copy sits behind a transparent one.
// The copy sets the height and their parent scrolls, so there's no scrolling to keep in step.
const CodeEditor = ({
  value,
  lang,
  ...props
}: Omit<React.ComponentProps<typeof Textarea>, "value" | "variant" | "className"> & {
  value: string;
  lang: Language;
}) => (
  <div className="min-h-0 flex-1 overflow-auto scrollbar-none scroll-fade">
    <div className="grid min-h-full grid-cols-1">
      <pre aria-hidden data-slot="code-editor-highlight" className={metrics}>
        {/* The space gives a final empty line its height. */}
        <Tokens code={value} lang={lang} />{" "}
      </pre>
      <Textarea
        value={value}
        variant="overlay"
        className={metrics}
        spellCheck={false}
        autoCapitalize="off"
        autoCorrect="off"
        {...props}
      />
    </div>
  </div>
);

export { CodeEditor };
