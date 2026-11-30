import type { MarkdownComponentProps } from "@tanstack/markdown/react";

const Paragraph = (props: MarkdownComponentProps<"p">) => <p {...props} className="max-w-prose" />;

const Code = (props: MarkdownComponentProps<"code">) => (
  <code
    {...props}
    dir="ltr"
    className="bg-muted box-decoration-clone px-1 py-0.5 font-mono text-xs text-foreground"
  />
);

const BulletList = (props: MarkdownComponentProps<"ul">) => (
  <ul {...props} className="flex list-disc flex-col gap-1 ps-5 marker:text-muted-foreground" />
);

const NumberedList = (props: MarkdownComponentProps<"ol">) => (
  <ol {...props} className="flex list-decimal flex-col gap-1 ps-5 marker:text-muted-foreground" />
);

const Strong = (props: MarkdownComponentProps<"strong">) => (
  <strong {...props} className="font-medium text-foreground" />
);

const prose = { p: Paragraph, code: Code, ul: BulletList, ol: NumberedList, strong: Strong };

export { prose };
