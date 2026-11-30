import { PauseIcon, PlayIcon } from "@phosphor-icons/react";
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
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const slides = ["Lamp", "Chair", "Desk", "Shelf", "Rug"];

const CarouselBench = ({ settings, confirm, onChange }: BenchProps) => {
  const [page, setPage] = useState(1);
  const [playing, setPlaying] = useState(false);
  return (
    <div className="flex w-80 flex-col gap-4 in-data-sized:w-full">
      <Carousel
        aria-label="Featured products"
        page={page}
        playing={playing}
        interval={1000}
        loop={settings.loop}
        disabled={settings.disabled}
        slidesPerPage={settings.twoUp ? 2 : 1}
        data-agent-confirm={confirm}
        onPageChange={(next, details) => {
          if (onChange(details)) {
            setPage(next);
          }
        }}
        onPlayingChange={(next, details) => {
          if (onChange(details)) {
            setPlaying(next);
          }
        }}
      >
        <CarouselPrevious aria-label="Previous slide" />
        <CarouselViewport className="w-56">
          <CarouselContent>
            {slides.map((slide) => (
              <CarouselItem key={slide} className={settings.twoUp ? "basis-1/2" : undefined}>
                <div className="flex h-24 items-center justify-center bg-muted">{slide}</div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </CarouselViewport>
        <CarouselNext aria-label="Next slide" />
        <CarouselIndicatorGroup aria-label="Slides">
          {(settings.twoUp ? [1, 2, 3] : [1, 2, 3, 4, 5]).map((item) => (
            <CarouselIndicator key={item} aria-label={`Page ${item}`} />
          ))}
        </CarouselIndicatorGroup>
        <CarouselPlayToggle aria-label="Rotate slides">
          {(state) => (state.playing ? <PauseIcon aria-hidden /> : <PlayIcon aria-hidden />)}
        </CarouselPlayToggle>
      </Carousel>
      <Result label="Showing" value={`Page ${page}, ${playing ? "rotating" : "still"}`} />
    </div>
  );
};

export { CarouselBench, slides };
