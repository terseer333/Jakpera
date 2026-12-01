import {
  ArrowLeftRight,
  Bot,
  Code2,
  Layout,
  MessageSquareCode,
  SearchCheck,
  Server,
  ShieldCheck,
  Sparkles,
  Terminal,
  Wrench,
} from 'lucide-react';

const GROUP_ICONS = {
  Languages: Code2,
  Frontend: Layout,
  Backend: Server,
  Tools: Wrench,
  'AI-native workflow': Sparkles,
};

function SvgIcon({ children, viewBox = '0 0 24 24' }) {
  return (
    <svg
      viewBox={viewBox}
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  );
}

const SKILL_SVGS = {
  Go: () => (
    <SvgIcon>
      <rect x="1.5" y="5" width="21" height="14" rx="4" fill="#00ADD8" />
      <path
        d="M10.2 10.2C9.7 9.6 8.9 9.2 8 9.2C6.3 9.2 5 10.5 5 12.1C5 13.7 6.3 14.9 8 14.9C9.4 14.9 10.5 14 10.7 12.6H8.2V11.4H12.1V12.2C12.1 14.7 10.4 16.3 8 16.3C5.5 16.3 3.5 14.4 3.5 12.1C3.5 9.7 5.5 7.8 8 7.8C9.4 7.8 10.6 8.4 11.4 9.4L10.2 10.2ZM16.5 7.8C18.8 7.8 20.5 9.6 20.5 12C20.5 14.4 18.8 16.3 16.5 16.3C14.2 16.3 12.5 14.4 12.5 12C12.5 9.6 14.2 7.8 16.5 7.8ZM16.5 9.3C15.1 9.3 14.1 10.4 14.1 12C14.1 13.6 15.1 14.8 16.5 14.8C17.9 14.8 18.9 13.6 18.9 12C18.9 10.4 17.9 9.3 16.5 9.3Z"
        fill="#0B0F14"
      />
    </SvgIcon>
  ),
  Python: () => (
    <SvgIcon>
      <path
        d="M11.9 2C7.4 2 7.7 4 7.7 4V6.2H12.1V6.9H5.9C5.9 6.9 3 6.6 3 11.1C3 15.6 5.5 15.4 5.5 15.4H7V13.3C7 13.3 6.9 10.8 9.5 10.8H13.7C13.7 10.8 16.1 10.8 16.1 8.5V4.6C16.1 4.6 16.5 2 11.9 2ZM9.6 3.5C10 3.5 10.4 3.8 10.4 4.3C10.4 4.7 10 5.1 9.6 5.1C9.2 5.1 8.8 4.7 8.8 4.3C8.8 3.8 9.2 3.5 9.6 3.5Z"
        fill="#3776AB"
      />
      <path
        d="M12.1 22C16.6 22 16.3 20 16.3 20V17.8H11.9V17.1H18.1C18.1 17.1 21 17.4 21 12.9C21 8.4 18.5 8.6 18.5 8.6H17V10.7C17 10.7 17.1 13.2 14.5 13.2H10.3C10.3 13.2 7.9 13.2 7.9 15.5V19.4C7.9 19.4 7.5 22 12.1 22ZM14.4 20.5C14 20.5 13.6 20.2 13.6 19.7C13.6 19.3 14 18.9 14.4 18.9C14.8 18.9 15.2 19.3 15.2 19.7C15.2 20.2 14.8 20.5 14.4 20.5Z"
        fill="#FFD43B"
      />
    </SvgIcon>
  ),
  JavaScript: () => (
    <SvgIcon>
      <rect x="2" y="2" width="20" height="20" rx="3" fill="#F7DF1E" />
      <path
        d="M13 17.2C13.4 17.9 14 18.4 15.1 18.4C16 18.4 16.6 18 16.6 17.3C16.6 16.6 16 16.3 15.1 15.9L14.5 15.6C12.9 14.9 11.9 14.1 11.9 12.3C11.9 10.7 13.1 9.5 15 9.5C16.4 9.5 17.4 10 18.1 11.2L16.4 12.3C16 11.6 15.6 11.3 15 11.3C14.3 11.3 13.9 11.7 13.9 12.3C13.9 13 14.3 13.3 15.3 13.7L15.9 14C17.8 14.8 18.8 15.6 18.8 17.4C18.8 19.4 17.2 20.4 15.1 20.4C13.1 20.4 11.8 19.5 11.2 18.2L13 17.2ZM7.4 17.4C7.7 18 8.1 18.4 8.8 18.4C9.5 18.4 9.9 18.1 9.9 17V9.7H12V17C12 19.2 10.7 20.4 8.9 20.4C7.2 20.4 6.2 19.5 5.7 18.4L7.4 17.4Z"
        fill="#0B0F14"
      />
    </SvgIcon>
  ),
  React: () => (
    <SvgIcon>
      <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
      <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="#61DAFB" strokeWidth="1.4" />
      <ellipse
        cx="12"
        cy="12"
        rx="9.5"
        ry="3.8"
        transform="rotate(60 12 12)"
        stroke="#61DAFB"
        strokeWidth="1.4"
      />
      <ellipse
        cx="12"
        cy="12"
        rx="9.5"
        ry="3.8"
        transform="rotate(120 12 12)"
        stroke="#61DAFB"
        strokeWidth="1.4"
      />
    </SvgIcon>
  ),
  Vite: () => (
    <SvgIcon>
      <path d="M21 4.5L12.3 20.5C12.1 20.9 11.6 20.9 11.4 20.5L3 4.5C2.8 4.1 3.1 3.6 3.6 3.7L11.8 5.2C11.9 5.2 12.1 5.2 12.2 5.2L20.4 3.7C20.9 3.6 21.2 4.1 21 4.5Z" fill="#646CFF" />
      <path d="M16.1 3.2L10.3 4.3L9.9 11.4L11.9 10.9L11.3 15.2L13.1 14.7L12.5 18.3L17.1 9.9L14.5 10.4L16.1 3.2Z" fill="#FFD62E" />
    </SvgIcon>
  ),
  'Tailwind CSS': () => (
    <SvgIcon>
      <path
        d="M12 6C9.33 6 7.67 7.33 7 10C8 8.67 9.17 8.17 10.5 8.5C11.26 8.69 11.8 9.24 12.4 9.85C13.38 10.84 14.51 12 17 12C19.67 12 21.33 10.67 22 8C21 9.33 19.83 9.83 18.5 9.5C17.74 9.31 17.2 8.76 16.6 8.15C15.62 7.16 14.49 6 12 6ZM7 12C4.33 12 2.67 13.33 2 16C3 14.67 4.17 14.17 5.5 14.5C6.26 14.69 6.8 15.24 7.4 15.85C8.38 16.84 9.51 18 12 18C14.67 18 16.33 16.67 17 14C16 15.33 14.83 15.83 13.5 15.5C12.74 15.31 12.2 14.76 11.6 14.15C10.62 13.16 9.49 12 7 12Z"
        fill="#38BDF8"
      />
    </SvgIcon>
  ),
  'HTML5 & CSS3': () => (
    <SvgIcon>
      <path d="M4 3H20L18.5 18.7L12 21L5.5 18.7L4 3Z" fill="#E34F26" />
      <path d="M12 4.5V19.4L17.2 17.7L18.4 4.5H12Z" fill="#EF652A" />
      <path
        d="M8.5 7.5H15.5L15.2 9.8H10.7L10.9 12H15L14.5 16.3L12 17.1L9.5 16.3L9.3 14.2H11.4L11.5 15L12 15.2L12.6 15L12.8 13.7H9.1L8.5 7.5Z"
        fill="#FFFFFF"
      />
    </SvgIcon>
  ),
  'Go net/http': () => (
    <SvgIcon>
      <circle cx="12" cy="12" r="9.5" stroke="#00ADD8" strokeWidth="1.6" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9.5" stroke="#00ADD8" strokeWidth="1.4" />
      <path d="M3 9.5H21M3 14.5H21" stroke="#00ADD8" strokeWidth="1.4" />
    </SvgIcon>
  ),
  FastAPI: () => (
    <SvgIcon>
      <circle cx="12" cy="12" r="10" fill="#009688" />
      <path d="M13.2 5.5L7.5 13.3H12L10.8 18.5L16.5 10.7H12L13.2 5.5Z" fill="#FFFFFF" />
    </SvgIcon>
  ),
  'Node.js & Express': () => (
    <SvgIcon>
      <path
        d="M12 2.2L20.5 7.1V16.9L12 21.8L3.5 16.9V7.1L12 2.2Z"
        fill="#5FA04E"
      />
      <path
        d="M12 6.5L16.8 9.2V14.8L12 17.5L7.2 14.8V9.2L12 6.5Z"
        fill="#0B0F14"
        fillOpacity="0.28"
      />
    </SvgIcon>
  ),
  PostgreSQL: () => (
    <SvgIcon>
      <ellipse cx="12" cy="6.2" rx="7.5" ry="3.2" fill="#4169E1" />
      <path
        d="M4.5 6.2V11.8C4.5 13.6 7.9 15 12 15C16.1 15 19.5 13.6 19.5 11.8V6.2"
        stroke="#4169E1"
        strokeWidth="1.8"
      />
      <path
        d="M4.5 11.8V17.4C4.5 19.2 7.9 20.6 12 20.6C16.1 20.6 19.5 19.2 19.5 17.4V11.8"
        stroke="#60A5FA"
        strokeWidth="1.8"
      />
    </SvgIcon>
  ),
  'Git & GitHub': () => (
    <SvgIcon>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.58 2 12.26C2 16.79 4.87 20.64 8.84 22C9.34 22.09 9.52 21.78 9.52 21.51C9.52 21.27 9.51 20.47 9.51 19.62C6.73 20.24 6.14 18.4 6.14 18.4C5.69 17.22 5.03 16.91 5.03 16.91C4.12 16.27 5.1 16.29 5.1 16.29C6.1 16.36 6.63 17.34 6.63 17.34C7.52 18.9 8.97 18.45 9.54 18.19C9.63 17.53 9.89 17.08 10.18 16.82C7.96 16.56 5.62 15.68 5.62 11.77C5.62 10.65 6.01 9.74 6.65 9.03C6.55 8.77 6.2 7.72 6.75 6.31C6.75 6.31 7.59 6.03 9.5 7.36C10.3 7.13 11.15 7.02 12 7.02C12.85 7.02 13.7 7.13 14.5 7.36C16.41 6.03 17.25 6.31 17.25 6.31C17.8 7.72 17.45 8.77 17.35 9.03C17.99 9.74 18.38 10.65 18.38 11.77C18.38 15.69 16.04 16.56 13.81 16.81C14.17 17.13 14.49 17.76 14.49 18.72C14.49 20.1 14.48 21.17 14.48 21.51C14.48 21.78 14.66 22.1 15.17 22C19.13 20.64 22 16.79 22 12.26C22 6.58 17.52 2 12 2Z"
        fill="#E8EDF3"
      />
    </SvgIcon>
  ),
  'Linux / Ubuntu': () => (
    <SvgIcon>
      <circle cx="12" cy="12" r="9.5" fill="#E95420" />
      <circle cx="12" cy="12" r="4.2" stroke="#FFFFFF" strokeWidth="1.8" />
      <circle cx="12" cy="6" r="1.4" fill="#FFFFFF" />
      <circle cx="7" cy="15.2" r="1.4" fill="#FFFFFF" />
      <circle cx="17" cy="15.2" r="1.4" fill="#FFFFFF" />
    </SvgIcon>
  ),
  'VS Code': () => (
    <SvgIcon>
      <path
        d="M17.5 2.5L21 4.2V19.8L17.5 21.5L9.2 13.9L5.1 17L3.2 16V8L5.1 7L9.2 10.1L17.5 2.5ZM17.5 6.8L12.1 12L17.5 17.2V6.8Z"
        fill="#007ACC"
      />
    </SvgIcon>
  ),
  Render: () => (
    <SvgIcon>
      <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#46E3B7" fillOpacity="0.16" stroke="#46E3B7" strokeWidth="1.5" />
      <path
        d="M8.2 16.5V7.5H13C14.8 7.5 16 8.6 16 10.3C16 11.9 14.9 12.9 13.3 13.1L16.2 16.5H13.7L11.1 13.2H10.2V16.5H8.2ZM10.2 11.4H12.7C13.5 11.4 14 11 14 10.3C14 9.6 13.5 9.2 12.7 9.2H10.2V11.4Z"
        fill="#46E3B7"
      />
    </SvgIcon>
  ),
  Vercel: () => (
    <SvgIcon>
      <path d="M12 4L21 19.5H3L12 4Z" fill="#E8EDF3" />
    </SvgIcon>
  ),
};

const LUCIDE_SKILL_ICONS = {
  'REST APIs': ArrowLeftRight,
  'AI-assisted programming': Bot,
  'Prompt engineering': MessageSquareCode,
  'Reviewing AI-generated code': ShieldCheck,
  'AI-supported research': SearchCheck,
};

export function SkillGroupIcon({ group }) {
  const Icon = GROUP_ICONS[group] || Code2;
  return <Icon className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />;
}

export function SkillIcon({ name }) {
  const SvgRenderer = SKILL_SVGS[name];
  if (SvgRenderer) {
    return <SvgRenderer />;
  }

  const LucideIcon = LUCIDE_SKILL_ICONS[name] || Terminal;
  return <LucideIcon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />;
}
