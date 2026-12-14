import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

function Icon({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="20"
      height="20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      {children}
    </svg>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M12 5v14M5 12h14" />
    </Icon>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m20 20-4-4" />
    </Icon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M6 6l12 12M18 6 6 18" />
    </Icon>
  );
}

export function PencilIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16v4Z" />
      <path d="m13.5 6.5 4 4" />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Icon>
  );
}

export function ToothIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.2 3.5c-2.6 0-4 2-4 4.3 0 2 .9 3.4 1.4 5.4.5 2 .5 4.3 1.3 6.3.4 1 1.4 1.5 2.1.6.9-1.1.9-3.4 1.6-4.6.4-.7 1.2-.7 1.6 0 .7 1.2.7 3.5 1.6 4.6.7.9 1.7.4 2.1-.6.8-2 .8-4.3 1.3-6.3.5-2 1.4-3.4 1.4-5.4 0-2.3-1.4-4.3-4-4.3-1.6 0-2.1.8-3.8.8S8.8 3.5 7.2 3.5Z" />
    </Icon>
  );
}
