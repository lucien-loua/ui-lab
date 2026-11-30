import { DitherField } from "@/components/primitives/dither";
import { canDraw } from "@/components/primitives/dither/word";

const Message = ({
  word,
  otherwise,
  torn,
  title,
  description,
  children,
}: {
  word: string;
  otherwise: string;
  torn?: boolean;
  title: React.ReactNode;
  description: string;
  children: React.ReactNode;
}) => (
  <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
    <div className="relative min-h-32 flex-1">
      <DitherField
        className="absolute inset-0"
        word={canDraw(word) ? word : otherwise}
        torn={torn}
      />
    </div>
    <div className="flex shrink-0 flex-col gap-6 border-t px-6 py-8 lg:px-12 lg:py-12">
      <div className="flex flex-col gap-3">
        <h1 className="font-heading text-2xl leading-[1.2] font-medium tracking-[-0.02em] text-balance wrap-anywhere outline-none lg:text-3xl">
          {title}
        </h1>
        <p className="max-w-prose text-sm text-pretty text-muted-foreground">{description}</p>
      </div>
      <div className="flex flex-wrap gap-3">{children}</div>
    </div>
  </main>
);

export { Message };
