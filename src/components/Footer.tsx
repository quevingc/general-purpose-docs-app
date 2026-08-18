import { useSettings } from "@/context/SettingsContext";
import { useToast } from "@/context/ToastContext";
import { FOOTER_LINK_CATEGORY_LABELS } from "@/types";
import type { FooterLinkCategory } from "@/types";

function GithubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.5 0 12.3c0 5.44 3.44 10.05 8.21 11.68.6.12.82-.27.82-.6 0-.3-.01-1.08-.02-2.12-3.34.75-4.04-1.66-4.04-1.66-.55-1.44-1.34-1.83-1.34-1.83-1.09-.77.08-.75.08-.75 1.21.09 1.84 1.28 1.84 1.28 1.07 1.87 2.81 1.33 3.5 1.02.11-.79.42-1.33.76-1.64-2.67-.31-5.47-1.38-5.47-6.13 0-1.35.46-2.46 1.22-3.32-.12-.31-.53-1.57.12-3.28 0 0 1-.33 3.3 1.27a11.2 11.2 0 0 1 3-.42c1.02 0 2.04.14 3 .42 2.28-1.6 3.29-1.27 3.29-1.27.65 1.71.24 2.97.12 3.28.76.86 1.22 1.97 1.22 3.32 0 4.76-2.81 5.82-5.48 6.12.43.39.81 1.16.81 2.34 0 1.69-.02 3.05-.02 3.46 0 .33.22.72.83.6C20.57 22.34 24 17.73 24 12.3 24 5.5 18.63 0 12 0Z" />
    </svg>
  );
}
function TwitterIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 4l16 16M20 4L4 20" />
    </svg>
  );
}
function InstagramIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
    </svg>
  );
}
function FacebookIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
      <path d="M13.5 22v-8.4h2.8l.4-3.3h-3.2V8.1c0-.95.27-1.6 1.63-1.6H17V3.5C16.72 3.46 15.75 3.4 14.6 3.4c-2.4 0-4.05 1.46-4.05 4.15v2.75H7.75v3.3h2.8V22h3Z" />
    </svg>
  );
}
function LinkedinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <line x1="7" y1="10" x2="7" y2="17" />
      <circle cx="7" cy="6.5" r="1.1" fill="currentColor" stroke="none" />
      <path d="M11 17v-4a2 2 0 0 1 4 0v4" />
      <line x1="11" y1="10" x2="11" y2="17" />
    </svg>
  );
}
function YoutubeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="5" width="20" height="14" rx="4" />
      <path d="M10 9l6 3-6 3V9Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
function DiscordIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="3" y="7" width="18" height="10" rx="5" />
      <circle cx="9" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <circle cx="15" cy="12" r="1.3" fill="currentColor" stroke="none" />
    </svg>
  );
}
function EmailIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="m3 6 9 7 9-7" />
    </svg>
  );
}
function WebsiteIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <circle cx="12" cy="12" r="10" />
      <path d="M2 12h20" />
      <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10Z" />
    </svg>
  );
}
function LinkIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M10 14a5 5 0 0 1 0-7l3-3a5 5 0 0 1 7 7l-1.5 1.5" />
      <path d="M14 10a5 5 0 0 1 0 7l-3 3a5 5 0 0 1-7-7l1.5-1.5" />
    </svg>
  );
}

const ICONS: Record<FooterLinkCategory, JSX.Element> = {
  github: <GithubIcon />,
  twitter: <TwitterIcon />,
  instagram: <InstagramIcon />,
  facebook: <FacebookIcon />,
  linkedin: <LinkedinIcon />,
  youtube: <YoutubeIcon />,
  discord: <DiscordIcon />,
  email: <EmailIcon />,
  website: <WebsiteIcon />,
  custom: <LinkIcon />,
};

export default function Footer() {
  const { settings } = useSettings();
  const { showToast } = useToast();
  const year = new Date().getFullYear();

  const copyEmail = async (email: string) => {
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`);
    } catch {
      showToast("Couldn't copy — copy it manually: " + email, "error");
    }
  };

  return (
    <footer className="mt-24 border-t border-border-subtle">
      <div className="mx-auto flex max-w-[1400px] flex-col items-center gap-4 px-6 py-10">
        {settings.links.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-3">
            {settings.links.map((link) =>
              link.category === "email" ? (
                <button
                  key={link.id}
                  type="button"
                  onClick={() => copyEmail(link.value)}
                  aria-label={link.label || `Copy email: ${link.value}`}
                  title={`Copy ${link.value}`}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle text-text-secondary transition-colors hover:border-border-mid hover:text-text-primary"
                >
                  {ICONS.email}
                </button>
              ) : (
                <a
                  key={link.id}
                  href={link.value}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={link.label || FOOTER_LINK_CATEGORY_LABELS[link.category]}
                  title={link.label || FOOTER_LINK_CATEGORY_LABELS[link.category]}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle text-text-secondary transition-colors hover:border-border-mid hover:text-text-primary"
                >
                  {ICONS[link.category] ?? ICONS.custom}
                </a>
              )
            )}
          </div>
        )}

        <div className="flex items-center gap-2 text-[13px] text-text-muted">
          {settings.logo_url ? (
            <img src={settings.logo_url} alt={settings.app_title} className="h-4 w-4 rounded-sm object-contain" />
          ) : (
            <span className="flex h-4 w-4 items-center justify-center rounded-sm bg-brand-teal text-[9px] font-semibold text-text-inverse">
              {settings.app_title.slice(0, 1).toUpperCase()}
            </span>
          )}
          © {settings.app_title} {year}
        </div>
      </div>
    </footer>
  );
}
