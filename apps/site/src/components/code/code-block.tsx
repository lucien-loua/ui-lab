import { cn } from "cn";
import { highlighter } from "@/lib/highlight";

type Language = "json" | "tsx";

function Tokens({ code, lang }: { code: string; lang: Language }) {
  return highlighter.tokenize(code, { lang }).tokens.map((token, index) =>
    token.className ? (
      <span key={index} className={`th-token th-${token.className}`}>
        {token.value}
      </span>
    ) : (
      token.value
    ),
  );
}

function CodeBlock({
  code,
  lang,
  className,
  ...props
}: Omit<React.ComponentProps<"pre">, "children"> & { code: string; lang: Language }) {
  return (
    <pre
      data-slot="code-block"
      tabIndex={0}
      className={cn(
        "min-h-0 flex-1 overflow-auto p-3 font-mono text-xs outline-none focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:ring-inset scrollbar-none scroll-fade",
        className,
      )}
      {...props}
    >
      <code>
        <Tokens code={code} lang={lang} />
      </code>
    </pre>
  );
}

export { CodeBlock, Tokens, type Language };
