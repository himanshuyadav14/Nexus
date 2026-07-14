import Image from "next/image";
import { cn } from "@/lib/utils";
import { APP_NAME } from "@/lib/constants";

const LOGO_SRC = "/logo.png";

type BrandLogoSize = "sm" | "md" | "lg" | "xl";

const SIZE_PX: Record<BrandLogoSize, number> = {
  sm: 28,
  md: 32,
  lg: 40,
  xl: 48,
};

interface BrandLogoProps {
  size?: BrandLogoSize;
  showWordmark?: boolean;
  className?: string;
  wordmarkClassName?: string;
  priority?: boolean;
}

export function BrandLogo({
  size = "md",
  showWordmark = false,
  className,
  wordmarkClassName,
  priority = false,
}: BrandLogoProps) {
  const px = SIZE_PX[size];

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <Image
        src={LOGO_SRC}
        alt={APP_NAME}
        width={px}
        height={px}
        priority={priority}
        className="shrink-0 rounded-lg object-contain"
      />
      {showWordmark ? (
        <span
          className={cn(
            "font-semibold tracking-tight text-foreground",
            wordmarkClassName
          )}
        >
          {APP_NAME}
        </span>
      ) : null}
    </span>
  );
}

export default BrandLogo;
