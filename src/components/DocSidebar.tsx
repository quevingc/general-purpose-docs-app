import { Link } from "react-router-dom";
import type { DocNode } from "@/types";

interface Props {
  tree: DocNode[];
  basePath: string; // e.g. /p/tools/turso/docs
  activeSlug?: string;
  projectName: string;
  onNavigate?: () => void;
}

function Branch({
  nodes,
  basePath,
  activeSlug,
  depth,
  onNavigate,
}: {
  nodes: DocNode[];
  basePath: string;
  activeSlug?: string;
  depth: number;
  onNavigate?: () => void;
}) {
  return (
    <ul className={depth === 0 ? "space-y-0.5" : "mt-0.5 space-y-0.5 border-l border-border-subtle pl-3"}>
      {nodes.map((node) => {
        const isActive = node.slug === activeSlug;
        return (
          <li key={node.id}>
            <Link
              to={`${basePath}/${node.slug}`}
              onClick={onNavigate}
              className={`block rounded-md px-2 py-1.5 text-[14px] leading-[24px] transition-colors ${
                isActive
                  ? "bg-brand-teal/10 font-semibold text-brand-teal"
                  : "text-text-secondary hover:text-text-primary"
              }`}
            >
              {node.title}
            </Link>
            {node.children.length > 0 && (
              <Branch
                nodes={node.children}
                basePath={basePath}
                activeSlug={activeSlug}
                depth={depth + 1}
                onNavigate={onNavigate}
              />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export default function DocSidebar({ tree, basePath, activeSlug, projectName, onNavigate }: Props) {
  return (
    <nav className="text-sm">
      <div className="mb-3 px-2 text-[14px] font-semibold text-text-primary">{projectName}</div>
      {tree.length === 0 ? (
        <p className="px-2 text-[13px] text-text-muted">No pages yet.</p>
      ) : (
        <Branch nodes={tree} basePath={basePath} activeSlug={activeSlug} depth={0} onNavigate={onNavigate} />
      )}
    </nav>
  );
}
