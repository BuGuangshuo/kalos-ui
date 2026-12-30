const paths = {
  archive:
    "M2 3.6c0-1 .5-1.4 1.5-1.4h3c1 0 1.5.4 1.5 1.4v12.8c0 1-.5 1.4-1.5 1.4h-3c-1 0-1.5-.4-1.5-1.4z M2 6h6 M9 5.3c-.3-1 0-1.5 1-1.8l2.5-.8c1-.3 1.6 0 1.9 1l3.7 11.4c.3 1-.1 1.6-1.1 1.9l-2.4.8c-1 .3-1.6 0-1.9-1z M10 8l5.1-1.7",
  mail: "M2 10c0-5.9.9-7 8-7s8 1.1 8 7-.9 7-8 7-8-1.1-8-7ZM2.6 5.7 8.4 9a3.4 3.4 0 0 0 3.2 0l5.8-3.3",
  reply:
    "M17.8 9C17.7 3.7 16.9 3 10 3c-7.1 0-8 1.1-8 7s.9 7 7 7M2.6 5.7 8.4 9a3.4 3.4 0 0 0 3.2 0l5.8-3.3M14 11.4l-2.2 2.2 2.2 2.2m-2.2-2.2h3.4c2.4 0 2.8 1.4 2.8 4.2",
  forward: "M8.5 5.5H7a3.5 3.5 0 0 0 0 7h9.5M14 10l2.5 2.5L14 15",
  compose:
    "M17.4 9.5c0 6.6-.4 8.2-7.4 8.2-6.6 0-7.6-.9-7.6-7.7C2.4 3.7 3 2.4 10 2.4M7.3 9.5l7.1-7.1a2.1 2.1 0 0 1 3 3l-7.1 7.1-4 1 1-4ZM13.7 3.1l3 3",
};
export function MailIcon({ name, size = 16 }: { name: keyof typeof paths; size?: number }) {
  return (
    <svg
      aria-hidden
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
