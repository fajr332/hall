import type { SVGProps } from "react";

export type IconName =
  | "spark" | "arrow" | "heart" | "paper" | "people" | "bulb"
  | "search" | "seed" | "bookmark" | "menu" | "plus";

export function Icon({ name, ...props }: SVGProps<SVGSVGElement> & { name: IconName }) {
  return (
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {name === "spark" && <path d="m24 4 4 13 13-4-8 11 10 8-14-1-5 13-4-13-14 1 10-8-8-11 13 4Z" />}
      {name === "arrow" && <><path d="M41 25c-12-2-23-1-33 0m13-12L8 25l14 11" /><path d="m39 20 1 7" /></>}
      {name === "heart" && <><path d="M24 40S5 29 5 17C5 4 20 5 24 15 29 4 43 5 43 18c0 11-19 22-19 22Z" /><path d="M12 16c0-3 3-5 5-4" /></>}
      {name === "paper" && <><path d="m10 5 23 1 8 9-1 27-31 1Z" /><path d="m32 6-1 10 10-1M16 23l18-1m-18 9 13-1" /></>}
      {name === "people" && <><path d="M19 24c-10 0-13 7-13 16h26c0-9-3-16-13-16Z" /><circle cx="19" cy="13" r="7" /><path d="M32 6c9 0 10 14 2 15m1 7c6 1 8 6 8 12h-5" /></>}
      {name === "bulb" && <><path d="M16 32C16 24 8 24 9 15 10-1 37-1 39 15c1 9-8 10-8 17Z" /><path d="m17 37 13-1m-11 6 9-1M24 31V19m-7-3 7 5 7-6M4 7 1 4m42 4 4-3M2 21h3m38-1h4" /></>}
      {name === "search" && <><circle cx="20" cy="20" r="14" /><path d="m31 30 11 11-5 4-11-12M12 18c0-5 4-7 7-7" /></>}
      {name === "seed" && <><path d="M24 42V22c-1-12 10-17 19-16 0 11-6 19-19 18ZM24 32C9 32 4 22 5 14c13 0 20 5 19 18Z" /><path d="m24 23 11-10M24 32 12 21M9 43c9-4 20-4 30-1" /></>}
      {name === "bookmark" && <path d="m12 5 24 1-1 37-11-9-12 10Z" />}
      {name === "menu" && <path d="m7 12 34-1M8 25l32-1M7 37h34" />}
      {name === "plus" && <path d="m24 7-1 34M7 23l34 1" />}
    </svg>
  );
}