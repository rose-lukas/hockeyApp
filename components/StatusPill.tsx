import { isFinished } from "@/lib/time";
import type { Status } from "@/lib/types";

const STYLE: Record<Status, string> = {
  paid: "bg-paid-soft text-paid border-transparent",
  pending: "bg-owing-soft text-owing border-transparent",
  not_paid: "bg-surface text-danger border-danger",
  waived: "bg-sunken text-muted border-transparent",
};

export const STATUS_LABEL: Record<Status, string> = {
  paid: "Paid",
  pending: "Pending",
  not_paid: "Not paid",
  waived: "Waived",
};

export function StatusPill({ status }: { status: Status }) {
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[13px] font-semibold ${STYLE[status]}`}>
      {STATUS_LABEL[status]}
    </span>
  );
}

export function BookingBadge({ status, faceoffAt }: { status: "planned" | "booked"; faceoffAt?: string }) {
  const booked = status === "booked";
  const finished = faceoffAt !== undefined && isFinished(faceoffAt);
  let style = "bg-owing-soft text-owing";
  let label = "Planned";
  if (finished) {
    style = "bg-sunken text-muted";
    label = "Finished";
  } else if (booked) {
    style = "bg-paid-soft text-paid";
    label = "Booked";
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-semibold ${style}`}>
      {label}
    </span>
  );
}
