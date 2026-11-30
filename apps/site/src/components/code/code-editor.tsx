import { Tokens } from "@/components/code/code-block";
import type { Language } from "@/components/code/code-block";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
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
  <ScrollArea className="min-h-0 flex-1">
    <ScrollAreaViewport className="scroll-fade">
      <ScrollAreaContent className="grid min-h-full grid-cols-1">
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
      </ScrollAreaContent>
    </ScrollAreaViewport>
    <ScrollAreaScrollbar orientation="vertical">
      <ScrollAreaThumb />
    </ScrollAreaScrollbar>
  </ScrollArea>
);

export { CodeEditor };
