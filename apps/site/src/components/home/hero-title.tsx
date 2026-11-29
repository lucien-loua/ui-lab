import { createParts } from "@ui-sdk/react/primitive";
import { cn } from "cn";
import { textRotator } from "@/components/home/text-rotator";

const { Root: TextRotator, Item: TextRotatorItem } = createParts(textRotator, {
  root: "div",
  item: "span",
});

const phrases = ["Try it for yourself.", "Watch an agent use it.", "Make it yours."];

// The arriving words follow each other 30 ms apart, once the leaving phrase has had its 150 ms
// to disappear: sooner, the two overlap.
const arrivals = [
  "group-data-[phase=active]/phrase:delay-150",
  "group-data-[phase=active]/phrase:delay-180",
  "group-data-[phase=active]/phrase:delay-210",
  "group-data-[phase=active]/phrase:delay-240",
  "group-data-[phase=active]/phrase:delay-270",
];

const type =
  "font-heading text-5xl leading-[1.08] font-medium tracking-[-0.045em] text-balance min-[1920px]:text-[4rem]";

// Screen readers get the whole title once, and so does anyone who asked for less motion. There
// is no pause button by choice: hovering or touching the phrases holds them.
const HeroTitle = () => (
  <>
    <h1 className={`${type} sr-only motion-reduce:not-sr-only`}>{phrases.join(" ")}</h1>
    {/* The phrases share one cell, so it is as tall as the longest and nothing below moves. */}
    <TextRotator aria-hidden count={phrases.length} className={`${type} grid motion-reduce:hidden`}>
      {phrases.map((phrase, index) => (
        <TextRotatorItem key={phrase} index={index} className="group/phrase [grid-area:1/1]">
          {phrase.split(" ").map((word, position) => (
            <span key={`${word}-${position}`}>
              <span
                className={cn(
                  "inline-block translate-y-1 opacity-0 blur-xs transition-[opacity,translate,filter] duration-250 ease-[cubic-bezier(0.2,0,0,1)] group-data-[phase=active]/phrase:translate-y-0 group-data-[phase=active]/phrase:opacity-100 group-data-[phase=active]/phrase:blur-none group-data-[phase=leaving]/phrase:-translate-y-1 group-data-[phase=leaving]/phrase:duration-150 group-data-[phase=leaving]/phrase:ease-out",
                  arrivals[position],
                )}
              >
                {word}
              </span>{" "}
            </span>
          ))}
        </TextRotatorItem>
      ))}
    </TextRotator>
  </>
);

export { HeroTitle };
