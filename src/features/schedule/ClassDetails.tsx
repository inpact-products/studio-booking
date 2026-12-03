import type { ClassInfo } from "./ClassInfo";

interface ClassDetailsProps {
  info: ClassInfo;
  spotsLeft: number;
}

export function ClassDetails({ info, spotsLeft }: ClassDetailsProps) {
  return (
    <div>
      <p className="class-time">{info.time} · with {info.instructor}</p>
      <p className="class-spots">{spotsLeft} spots left · ${info.price}</p>
    </div>
  );
}
