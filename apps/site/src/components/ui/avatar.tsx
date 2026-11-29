import {
  Avatar as AvatarPrimitive,
  AvatarImage as AvatarImagePrimitive,
  AvatarFallback as AvatarFallbackPrimitive,
} from "@ui-sdk/react/avatar";
import { cx } from "@/lib/cx";

const Avatar = ({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive>) => (
  <AvatarPrimitive
    className={cx(
      "relative flex size-8 shrink-0 overflow-hidden rounded-full select-none",
      className,
    )}
    {...props}
  />
);

const AvatarImage = ({
  className,
  ...props
}: React.ComponentProps<typeof AvatarImagePrimitive>) => (
  <AvatarImagePrimitive
    className={cx("aspect-square size-full object-cover", className)}
    {...props}
  />
);

const AvatarFallback = ({
  className,
  ...props
}: React.ComponentProps<typeof AvatarFallbackPrimitive>) => (
  <AvatarFallbackPrimitive
    className={cx(
      "flex size-full items-center justify-center rounded-full bg-muted text-sm text-muted-foreground",
      className,
    )}
    {...props}
  />
);

export { Avatar, AvatarImage, AvatarFallback };
