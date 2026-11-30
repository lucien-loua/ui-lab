import { ArrowsHorizontalIcon } from "@phosphor-icons/react";
import { useState } from "react";
import {
  NumberInput,
  NumberInputControl,
  NumberInputGroup,
  NumberInputScrubArea,
  NumberInputScrubAreaCursor,
} from "@/components/ui/number-input";
import { ChoiceRow } from "@/lab/elements/inspector/settings/choice-row";
import { widthLimits } from "@/lab/lib/width";

const WidthRow = ({
  width,
  onWidthChange,
  onWidthPreview,
}: {
  width: number | null;
  onWidthChange: (width: number | null) => void;
  onWidthPreview: (width: number) => void;
}) => {
  const [draft, setDraft] = useState(width);
  const [applied, setApplied] = useState(width);
  const [revision, setRevision] = useState(0);
  if (applied !== width) {
    setApplied(width);
    setDraft(width);
  }

  return (
    <>
      <ChoiceRow
        label="Width"
        value={width === null ? "auto" : "custom"}
        options={[
          { value: "auto", label: "Auto" },
          { value: "custom", label: "Custom" },
        ]}
        onValueChange={(value) => {
          onWidthChange(value === "auto" ? null : widthLimits.initial);
        }}
      />
      {width !== null && (
        <NumberInput
          key={revision}
          className="px-3 py-1.5"
          min={widthLimits.min}
          max={widthLimits.max}
          largeStep={40}
          value={draft}
          onValueChange={(value, details) => {
            setDraft(value);
            if (value !== null && details.reason !== "input-change") {
              onWidthPreview(value);
            }
          }}
          onValueCommit={(value) => {
            if (value !== null) {
              onWidthChange(value);
            }
          }}
        >
          <NumberInputGroup className="ms-auto w-30">
            <NumberInputScrubArea
              pixelsPerStep={1}
              className="flex h-full shrink-0 touch-none items-center px-2 font-normal text-muted-foreground hover:text-foreground data-scrubbing:text-foreground"
            >
              <span aria-hidden>W</span>
              <NumberInputScrubAreaCursor>
                <ArrowsHorizontalIcon aria-hidden className="-mt-2 -ml-2 size-4" />
              </NumberInputScrubAreaCursor>
            </NumberInputScrubArea>
            <NumberInputControl
              aria-label="Width in pixels"
              className="text-start"
              onBlur={(event) => {
                if (event.currentTarget.value.trim()) {
                  return;
                }
                setTimeout(() => {
                  setDraft(width);
                  setRevision((count) => count + 1);
                }, 0);
              }}
            />
            <span aria-hidden className="pe-2 text-sm text-muted-foreground select-none">
              px
            </span>
          </NumberInputGroup>
        </NumberInput>
      )}
    </>
  );
};

export { WidthRow };
