import { Tokens } from "@/components/code/code-block";
import type { Language } from "@/components/code/code-block";
import { Textarea } from "@/components/ui/textarea";

const metrics = "col-start-1 row-start-1 p-3 font-mono text-xs break-words whitespace-pre-wrap";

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
