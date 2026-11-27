import { avatarTone, initials } from "../utils/format";

interface AvatarProps {
  name: string;
  size?: "sm" | "md";
}

export default function Avatar({ name, size = "md" }: AvatarProps) {
  return (
    <span className={`avatar avatar-${size} ${avatarTone(name)}`} aria-hidden="true">
      {initials(name)}
    </span>
  );
}
