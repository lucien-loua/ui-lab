import { ScrollArea, ScrollAreaViewport } from "@/components/ui/scroll-area";
import { cx } from "@/lib/cx";
import { highlighter } from "@/lib/site/highlight";

type Language = "json" | "tsx";

const Tokens = ({ code, lang }: { code: string; lang: Language }) =>
  highlighter.tokenize(code, { lang }).tokens.map((token, index) =>
    token.className ? (
      <span key={index} className={`th-token th-${token.className}`}>
        {token.value}
      </span>
    ) : (
      token.value
    ),
  );

const CodeBlock = ({
  code,
  lang,
  className,
  ...props
}: Omit<React.ComponentProps<typeof ScrollAreaViewport>, "children"> & {
  code: string;
  lang: Language;
}) => (
  <ScrollArea data-slot="code-block" className="min-h-0 flex-1">
    <ScrollAreaViewport
      render={<section />}
      className={cx("p-3 font-mono text-xs whitespace-pre scrollbar-none scroll-fade", className)}
      {...props}
    >
      <pre className="m-0 [white-space:inherit]">
        <code>
          <Tokens code={code} lang={lang} />
        </code>
      </pre>
    </ScrollAreaViewport>
  </ScrollArea>
);

export { CodeBlock, Tokens, type Language };
