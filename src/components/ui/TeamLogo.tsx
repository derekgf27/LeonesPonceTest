import clsx from "clsx";
import Image from "next/image";
import type { Team } from "@/lib/types";

export function TeamLogo({ team, size = 40, className }: { team: Team; size?: number; className?: string }) {
  return (
    <span
      className={clsx("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-white", className)}
      style={{ width: size, height: size }}
    >
      {team.logo ? (
        <Image src={team.logo} alt={team.name} width={size * 2} height={size * 2} className="size-full object-contain p-[12%]" />
      ) : (
        <span className="font-display text-ink" style={{ fontSize: size * 0.4 }}>
          {team.name.slice(0, 2).toUpperCase()}
        </span>
      )}
    </span>
  );
}
