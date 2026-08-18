export type ContentType = "markdown" | "richtext";
export type Kind = "software" | "research" | "document" | "other";

export const KIND_LABELS: Record<Kind, string> = {
  software: "Software",
  research: "Research",
  document: "Document",
  other: "Other",
};

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sort_order: number;
  created_at: string;
}

export interface Project {
  id: string;
  category_id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  tags: string[];
  kind: Kind;
  showcase_content: string | null;
  showcase_content_type: ContentType;
  cover_image_url: string | null;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface Doc {
  id: string;
  project_id: string;
  parent_id: string | null;
  title: string;
  slug: string;
  content: string | null;
  content_type: ContentType;
  description: string | null;
  tags: string[];
  kind: Kind;
  published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface DocNode extends Doc {
  children: DocNode[];
}

export function buildDocTree(docs: Doc[]): DocNode[] {
  const byId = new Map<string, DocNode>();
  docs.forEach((d) => byId.set(d.id, { ...d, children: [] }));
  const roots: DocNode[] = [];
  byId.forEach((node) => {
    if (node.parent_id && byId.has(node.parent_id)) {
      byId.get(node.parent_id)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  const sortRec = (nodes: DocNode[]) => {
    nodes.sort((a, b) => a.sort_order - b.sort_order);
    nodes.forEach((n) => sortRec(n.children));
  };
  sortRec(roots);
  return roots;
}

/** Flatten a doc tree to a path-ordered list, useful for prev/next navigation. */
export function flattenDocTree(nodes: DocNode[]): DocNode[] {
  const out: DocNode[] = [];
  const walk = (list: DocNode[]) => {
    for (const n of list) {
      out.push(n);
      if (n.children.length) walk(n.children);
    }
  };
  walk(nodes);
  return out;
}

export type FontSizeScale = "sm" | "md" | "lg";
export type ThemeName = "dark" | "light";

export type FooterLinkCategory =
  | "github"
  | "twitter"
  | "instagram"
  | "facebook"
  | "linkedin"
  | "youtube"
  | "discord"
  | "email"
  | "website"
  | "custom";

export const FOOTER_LINK_CATEGORY_LABELS: Record<FooterLinkCategory, string> = {
  github: "GitHub",
  twitter: "X / Twitter",
  instagram: "Instagram",
  facebook: "Facebook",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  discord: "Discord",
  email: "Email",
  website: "Website",
  custom: "Other",
};

export interface FooterLink {
  id: string;
  category: FooterLinkCategory;
  /** Optional display/aria label override; defaults to the category label. */
  label?: string;
  /** A URL for every category except "email", where it's a bare email address. */
  value: string;
}

/** Tolerates the old fixed-shape `{github, proton, facebook, gmail}` object
 *  (or anything else unexpected) from settings rows created before this
 *  model existed, by treating it as "no links yet" rather than crashing. */
export function normalizeFooterLinks(raw: unknown): FooterLink[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter(
    (l): l is FooterLink =>
      !!l && typeof l === "object" && typeof (l as any).category === "string" && typeof (l as any).value === "string"
  );
}

export interface HomeContent {
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface AppSettings {
  id: number;
  app_title: string;
  logo_url: string | null;
  accent_color: string;
  font_family: string;
  font_size_scale: FontSizeScale;
  default_theme: ThemeName;
  links: FooterLink[];
  home_content: HomeContent;
  updated_at: string;
}
