import type { Settings } from "@/lab/types";

const indent = (text: string, spaces: number) => text.replaceAll(/^(?=.)/gmu, " ".repeat(spaces));

const imageCropperCode = (settings: Settings) => {
  const root = [
    'aria-label="Cover photo"',
    "src={src}",
    settings.square && "aspectRatio={1}",
    settings.frame && 'mode="frame"',
    "maxZoom={4}",
    "minWidth={64}",
    "minHeight={64}",
    settings.disabled && "disabled",
    settings.confirm && 'data-agent-confirm="Changes the crop"',
    settings.secret && "data-agent-secret",
    settings.rtl && 'dir="rtl"',
    'className="w-72"',
    "onCropCommit={(crop) => onSave(crop)}",
  ].filter(Boolean);

  return `import { ArrowClockwiseIcon, FlipHorizontalIcon } from "@phosphor-icons/react";
import type { ImageCrop } from "@ui-sdk/core";
import {
  ImageCropper,
  ImageCropperFlip,
  ImageCropperGrid,
  ImageCropperHandle,
  ImageCropperImage,
  ImageCropperRotate,
  ImageCropperSelection,
  ImageCropperViewport,
  ImageCropperZoom,
} from "@/components/ui/image-cropper";

const corners = ["nw", "ne", "se", "sw"] as const;

function CoverPhoto({ src, onSave }: { src: string; onSave: (crop: ImageCrop) => void }) {
  return (
    <ImageCropper
${indent(root.join("\n"), 6)}
    >
        <ImageCropperViewport className="h-48">
          <ImageCropperImage alt="Mountains at sunset" />
          <ImageCropperSelection>
            <ImageCropperGrid />
          </ImageCropperSelection>
          {corners.map((position) => (
            <ImageCropperHandle key={position} position={position} />
          ))}
        </ImageCropperViewport>
        <div className="flex w-full items-center gap-2">
          <ImageCropperZoom aria-label="Zoom" />
          <ImageCropperRotate aria-label="Rotate">
            <ArrowClockwiseIcon aria-hidden />
          </ImageCropperRotate>
          <ImageCropperFlip aria-label="Flip">
            <FlipHorizontalIcon aria-hidden />
          </ImageCropperFlip>
        </div>
    </ImageCropper>
  );
}

export { CoverPhoto };
`;
};

export { imageCropperCode };
