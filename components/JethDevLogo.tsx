import { cn } from "@/lib/utils";

interface JethDevLogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

const sizes = { sm: "", md: "text-4xl", lg: "text-6xl" };

export default function JethDevLogo({ className, size = "md" }: JethDevLogoProps) {
  return (
    <span aria-label="Jeth.Dev" className={cn("logo", sizes[size], className)}>
      Jeth<span className="logo-dot" />
      Dev
    </span>
  );
}
