import { cn } from "cn";
import {
  ScrollArea,
  ScrollAreaContent,
  ScrollAreaCorner,
  ScrollAreaScrollbar,
  ScrollAreaThumb,
  ScrollAreaViewport,
} from "@/components/ui/scroll-area";
import { highlighter } from "@/lib/site/highlight";

type Language = "json" | "shell" | "toml" | "tsx";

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
  wrap = false,
  ...props
}: Omit<React.ComponentProps<typeof ScrollAreaViewport>, "children" | "className"> & {
  code: string;
  lang: Language;
  wrap?: boolean;
}) => (
  <ScrollArea className="min-h-0 flex-1">
    <ScrollAreaViewport render={<section />} className="scroll-fade" {...props}>
      <ScrollAreaContent
        render={<pre />}
        className={cn(
          "p-3 font-mono text-xs",
          wrap ? "wrap-anywhere whitespace-pre-wrap" : "whitespace-pre",
        )}
      >
        <code>
          <Tokens code={code} lang={lang} />
        </code>
      </ScrollAreaContent>
    </ScrollAreaViewport>
    <ScrollAreaScrollbar orientation="vertical">
      <ScrollAreaThumb />
    </ScrollAreaScrollbar>
    {!wrap && (
      <ScrollAreaScrollbar orientation="horizontal">
        <ScrollAreaThumb />
      </ScrollAreaScrollbar>
    )}
    <ScrollAreaCorner />
  </ScrollArea>
);

export { CodeBlock, Tokens, type Language };
