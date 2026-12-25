import { getInitials } from "@/utils/get-initials";

interface AvatarProps {
  name: string;
  large?: boolean;
  /** A status colour, for lists where the avatar carries it. */
  tone?: "tone-ok" | "tone-warn" | "tone-bad" | "tone-info" | "tone-mute";
}

export const Avatar = ({ name, large = false, tone }: AvatarProps) => (
  <span aria-hidden="true" className={["avatar inline-grid flex-none place-items-center", large && "avatar-large", tone].filter(Boolean).join(" ")}>
    {name ? getInitials(name) : "?"}
  </span>
);

interface PersonProps {
  name: string;
  meta?: string;
}

export const Person = ({ name, meta }: PersonProps) => (
  <span className="who flex items-center gap-2.5">
    <Avatar name={name} />
    <span className="min-w-0">
      <span className="who-name block">{name}</span>
      {meta && <span className="who-meta block">{meta}</span>}
    </span>
  </span>
);
