import type { Settings } from "@/lab/types";

const carouselCode = (settings: Settings) => {
  const root = [
    'aria-label="Featured products"',
    "page={page}",
    "playing={playing}",
    "interval={4000}",
    settings.loop && "loop",
    settings.twoUp && "slidesPerPage={2}",
    settings.disabled && "disabled",
    settings.confirm && 'data-agent-confirm="Moves the carousel"',
    "onPageChange={(next) => setPage(next)}",
    "onPlayingChange={(next) => setPlaying(next)}",
  ].filter(Boolean);
  const wrapper = ['className="flex w-80 flex-col gap-4"', settings.rtl && 'dir="rtl"']
    .filter(Boolean)
    .join(" ");

  return `import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
import { useState } from "react";
import {
  Carousel,
  CarouselContent,
  CarouselIndicator,
  CarouselIndicatorGroup,
  CarouselItem,
  CarouselNext,
  CarouselPlayToggle,
  CarouselPrevious,
  CarouselViewport,
} from "@/components/ui/carousel";
import { Field, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

const slides = ["Lamp", "Chair", "Desk", "Shelf", "Rug"];

function FeaturedProducts() {
  const [page, setPage] = useState(1);
  const [playing, setPlaying] = useState(false);
  return (
    <div ${wrapper}>
      <Carousel
${root.map((line) => `        ${line}`).join("\n")}
      >
        <CarouselPrevious aria-label="Previous slide" />
        <CarouselViewport className="w-56">
          <CarouselContent>
            {slides.map((slide) => (
              <CarouselItem key={slide}${settings.twoUp ? ' className="basis-1/2"' : ""}>
                <div className="flex h-24 items-center justify-center bg-muted">{slide}</div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext aria-label="Next slide" />
        <CarouselIndicatorGroup aria-label="Slides">
          {${settings.twoUp ? "[1, 2, 3]" : "[1, 2, 3, 4, 5]"}.map((item) => (
            <CarouselIndicator key={item} aria-label={\`Page \${item}\`} />
          ))}
        </CarouselIndicatorGroup>
        <CarouselPlayToggle aria-label="Rotate slides">
          {(state) => (state.playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />)}
        </CarouselPlayToggle>
      </Carousel>
      <Field>
        <FieldLabel>Showing</FieldLabel>
        <Input readOnly value={\`Page \${page}, \${playing ? "rotating" : "still"}\`} />
      </Field>
    </div>
  );
}

export { FeaturedProducts };
`;
};

export { carouselCode };
