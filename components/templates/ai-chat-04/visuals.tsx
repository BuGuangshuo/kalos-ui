import { useId, type ComponentType } from "react";
import { ClaudeLogo, HubSpotLogo, OpenAILogo, SlackLogo } from "../ai-chat-shell/brand";

const marks: Record<string, string> = {
  builder: "111010101",
  reviewer: "101010101",
  writer: "111000111",
  ops: "010111010",
  researcher: "111111101",
  support: "111111000",
};

function patternFor(name: string) {
  const known = marks[name.trim().toLowerCase()];
  if (known) return known;
  let hash = 7;
  for (const letter of name) hash = (Math.imul(hash, 31) + letter.charCodeAt(0)) >>> 0;
  return Array.from({ length: 9 }, (_, i) => i === 4 || ((hash >>> i) & 1) ? "1" : "0").join("");
}

export function AgentMark({ name, color, busy = false, size = 16 }: {
  name: string; color: string; busy?: boolean; size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" aria-hidden="true">
      {Array.from(patternFor(name), (pixel, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        return (
          <rect key={i} x={2 + col * 4.5} y={2 + row * 4.5} width="3" height="3" rx=".75"
            fill={color} opacity={pixel === "1" ? 1 : 0.15}>
            {busy && <animate attributeName="opacity" values="1;.2;1" dur="1.2s"
              keySplines=".42 0 .58 1;.42 0 .58 1" calcMode="spline"
              begin={`${(row + col) * 120}ms`} repeatCount="indefinite" />}
          </rect>
        );
      })}
    </svg>
  );
}

// Product marks identify the apps and model providers used in this demo.
function GithubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"></path></svg>
  );
}

function LinearMark() {
  return (
    <svg viewBox="0 0 24 24" fill="#5E6AD2" aria-hidden="true">
      <path d="M2.886 4.18A11.982 11.982 0 0 1 11.99 0C18.624 0 24 5.376 24 12.009c0 3.64-1.62 6.903-4.18 9.105L2.887 4.18ZM1.817 5.626l16.556 16.556c-.524.33-1.075.62-1.65.866L.951 7.277c.247-.575.537-1.126.866-1.65ZM.322 9.163l14.515 14.515c-.71.172-1.443.282-2.195.322L0 11.358a12 12 0 0 1 .322-2.195Zm-.17 4.862 9.823 9.824a12.02 12.02 0 0 1-9.824-9.824Z"></path></svg>
  );
}

function DriveMark() {
  return (
    <svg viewBox="0 0 87.3 78" aria-hidden="true">
      <path fill="#0066DA" d="m6.6 66.85 3.85 6.65c.8 1.4 1.95 2.5 3.3 3.3l13.75-23.8h-27.5c0 1.55.4 3.1 1.2 4.5z"></path>
      <path fill="#00AC47" d="m43.65 25-13.75-23.8c-1.35.8-2.5 1.9-3.3 3.3l-25.4 44a9.06 9.06 0 0 0-1.2 4.5h27.5z"></path>
      <path fill="#EA4335" d="m73.55 76.8c1.35-.8 2.5-1.9 3.3-3.3l1.6-2.75 7.65-13.25c.8-1.4 1.2-2.95 1.2-4.5h-27.502l5.852 11.5z"></path>
      <path fill="#00832D" d="m43.65 25 13.75-23.8c-1.35-.8-2.9-1.2-4.5-1.2h-18.5c-1.6 0-3.15.45-4.5 1.2z"></path>
      <path fill="#2684FC" d="m59.8 53h-32.3l-13.75 23.8c1.35.8 2.9 1.2 4.5 1.2h50.8c1.6 0 3.15-.45 4.5-1.2z"></path>
      <path fill="#FFBA00" d="m73.4 26.5-12.7-22c-.8-1.4-1.95-2.5-3.3-3.3l-13.75 23.8 16.15 28h27.45c0-1.55-.4-3.1-1.2-4.5z"></path></svg>
  );
}

function GmailMark() {
  return (
    <svg viewBox="52 42 88 66" aria-hidden="true">
      <path fill="#4285F4" d="M58 108h14V74L52 59v43c0 3.32 2.69 6 6 6"></path>
      <path fill="#34A853" d="M120 108h14c3.32 0 6-2.69 6-6V59l-20 15"></path>
      <path fill="#FBBC04" d="M120 48v26l20-15v-8c0-7.42-8.47-11.65-14.4-7.2"></path>
      <path fill="#EA4335" d="M72 74V48l24 18 24-18v26L96 92"></path>
      <path fill="#C5221F" d="M52 51v8l20 15V48l-5.6-4.2c-5.94-4.45-14.4-.22-14.4 7.2"></path></svg>
  );
}

function StripeMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <rect width="24" height="24" rx="6" fill="#635BFF"></rect>
      <path fill="#fff" transform="translate(5 5) scale(0.5833)" d="M13.976 9.15c-2.172-.806-3.356-1.426-3.356-2.409 0-.831.683-1.305 1.901-1.305 2.227 0 4.515.858 6.09 1.631l.89-5.494C18.252.975 15.697 0 12.165 0 9.667 0 7.589.654 6.104 1.872 4.56 3.147 3.757 4.992 3.757 7.218c0 4.039 2.467 5.76 6.476 7.219 2.585.92 3.445 1.574 3.445 2.583 0 .98-.84 1.545-2.354 1.545-1.875 0-4.965-.921-6.99-2.109l-.9 5.555C5.175 22.99 8.385 24 11.714 24c2.641 0 4.843-.624 6.328-1.813 1.664-1.305 2.525-3.236 2.525-5.732 0-4.128-2.524-5.851-6.594-7.305h.003z"></path></svg>
  );
}

function GrokMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M3.005 8.858 11.788 21.4h3.904L6.908 8.858zM6.905 15.825 3 21.402h3.907l1.951-2.788zM16.585 2l-6.75 9.64 1.953 2.79L20.492 2zM17.292 21.402h3.205V6.16l-3.205 4.58z"></path></svg>
  );
}

function WebMark() {
  return (
    <svg viewBox="0 0 24 24" fill="none" color="currentColor" strokeWidth="1.9" stroke="currentColor" aria-hidden="true">
      <path d="M22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22" stroke="currentColor" strokeLinecap="round" strokeWidth="1.9"></path>
      <path d="M20 5.69899C19.0653 5.76636 17.8681 6.12824 17.0379 7.20277C15.5385 9.14361 14.039 9.30556 13.0394 8.65861C11.5399 7.6882 12.8 6.11636 11.0401 5.26215C9.89313 4.70542 9.73321 3.19045 10.3716 2" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.9"></path>
      <path d="M2 11C2.7625 11.6621 3.83046 12.2682 5.08874 12.2682C7.68843 12.2682 8.20837 12.7649 8.20837 14.7518C8.20837 16.7387 8.20837 16.7387 8.72831 18.2288C9.06651 19.1981 9.18472 20.1674 8.5106 21" stroke="currentColor" strokeLinejoin="round" strokeWidth="1.9"></path>
      <path d="M19.8988 19.9288L22 22M21.1083 17.0459C21.1083 19.2805 19.2932 21.0919 17.0541 21.0919C14.8151 21.0919 13 19.2805 13 17.0459C13 14.8114 14.8151 13 17.0541 13C19.2932 13 21.1083 14.8114 21.1083 17.0459Z" stroke="currentColor" strokeLinecap="round" strokeWidth="1.9"></path></svg>
  );
}

function GeminiMark() {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <defs>
      <linearGradient id={id} x1="0" y1="24" x2="24" y2="0" gradientUnits="userSpaceOnUse">
      <stop stopColor="#1C7DFF"></stop>
      <stop offset="0.52" stopColor="#1C69FF"></stop>
      <stop offset="1" stopColor="#B04DFF"></stop></linearGradient></defs>
      <path fill={`url(#${id})`} d="M11.04 19.32Q12 21.51 12 24q0-2.49.93-4.68.96-2.19 2.58-3.81t3.81-2.55Q21.51 12 24 12q-2.49 0-4.68-.93a12.3 12.3 0 0 1-3.81-2.58 12.3 12.3 0 0 1-2.58-3.81Q12 2.49 12 0q0 2.49-.96 4.68-.93 2.19-2.55 3.81a12.3 12.3 0 0 1-3.81 2.58Q2.49 12 0 12q2.49 0 4.68.96 2.19.93 3.81 2.55t2.55 3.81"></path></svg>
  );
}

const appLogos: Record<string, ComponentType> = {
  GitHub: GithubMark, Linear: LinearMark, Slack: SlackLogo, "Google Drive": DriveMark,
  Gmail: GmailMark, HubSpot: HubSpotLogo, Stripe: StripeMark, Web: WebMark,
};

type LogoProps = { name: string; size?: number };

function Logo({ Mark, size }: { Mark: ComponentType; size: number }) {
  return <span aria-hidden="true" style={{ display: "inline-grid", alignItems: "center", width: size, height: size, flex: "none" }}><Mark /></span>;
}

export function AppLogo({ name, size = 14 }: LogoProps) {
  return <Logo Mark={appLogos[name] ?? WebMark} size={size} />;
}

export function ModelLogo({ name, size = 14 }: LogoProps) {
  const mark = /gpt|openai/i.test(name) ? OpenAILogo
    : /gemini|google/i.test(name) ? GeminiMark
    : /grok|xai/i.test(name) ? GrokMark : ClaudeLogo;
  return <Logo Mark={mark} size={size} />;
}
