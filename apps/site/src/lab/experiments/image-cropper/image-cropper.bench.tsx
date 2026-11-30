import { ArrowClockwiseIcon, FlipHorizontalIcon } from "@phosphor-icons/react";
import { useState } from "react";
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
import { photo } from "@/lab/experiments/image-cropper/photo";
import { Result } from "@/lab/experiments/result";
import type { BenchProps } from "@/lab/types";

const corners = ["nw", "ne", "se", "sw"] as const;

interface Crop {
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  flipX: boolean;
}

const read = ({ x, y, width, height, rotation, flipX }: Crop) =>
  [
    `${Math.round(width)} × ${Math.round(height)} at ${Math.round(x)}, ${Math.round(y)}`,
    rotation !== 0 && `${rotation}°`,
    flipX && "mirrored",
  ]
    .filter(Boolean)
    .join(", ");

const CoverPhoto = ({ settings, confirm, onChange }: BenchProps) => {
  const [crop, setCrop] = useState("Loading");
  return (
    <div className="flex w-72 flex-col gap-3 in-data-sized:w-full">
      <ImageCropper
        aria-label="Cover photo"
        src={photo}
        aspectRatio={settings.square ? 1 : undefined}
        mode={settings.frame ? "frame" : "box"}
        maxZoom={4}
        minWidth={64}
        minHeight={64}
        disabled={settings.disabled}
        data-agent-confirm={confirm}
        onCropChange={(next, details) => {
          if (onChange(details)) {
            setCrop(read(next));
          }
        }}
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
      <Result label="Crop" value={crop} />
    </div>
  );
};

const ImageCropperBench = (props: BenchProps) => (
  <CoverPhoto key={`${props.settings.square}-${props.settings.frame}`} {...props} />
);

export { ImageCropperBench };
