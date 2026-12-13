import { createContext, useContext, type ReactNode } from "react";
import { Download } from "lucide-react";

export type ReaderDocument = {
  url: string;
  title: string;
  initialPage: number;
};
export const OpenDocument = createContext<
  ((doc: ReaderDocument) => void) | null
>(null);
const delivery = "https://jutsyl-documents.shaanali8213.chatgpt.site/pdf";

export function pdfUrl(source: string, download = false) {
  const url = new URL(source, document.baseURI);
  url.hash = "";
  if (url.protocol === "blob:" || url.origin === window.location.origin)
    return url.href;
  const endpoint = new URL(delivery);
  endpoint.searchParams.set("source", url.href);
  if (download) endpoint.searchParams.set("download", "1");
  return endpoint.href;
}

export function DownloadPdf({ url, title }: { url: string; title: string }) {
  const name = title.replace(/[/\\:*?"<>|]/g, "-").replace(/\.pdf$/i, "");
  return (
    <a
      className="pdf-download"
      href={pdfUrl(url, true)}
      download={name + ".pdf"}
      aria-label={"Download " + title + " PDF"}
      title="Download PDF"
    >
      <Download size={16} aria-hidden="true" />
    </a>
  );
}

type Props = {
  href: string;
  title: string;
  className?: string;
  initialPage?: number;
  asButton?: boolean;
  inline?: boolean;
  children: ReactNode;
};
export function DocumentLink({
  href,
  title,
  initialPage,
  asButton,
  inline,
  className,
  children,
}: Props) {
  const open = useContext(OpenDocument);
  const parsed = new URL(href, document.baseURI);
  if (!/\.pdf$/i.test(parsed.pathname) || !open)
    return (
      <a className={className} href={href} target="_blank" rel="noreferrer">
        {children}
      </a>
    );
  const page =
    initialPage ||
    Number(new URLSearchParams(parsed.hash.slice(1)).get("page")) ||
    1;
  parsed.hash = "";
  const read = () =>
    open({
      url: parsed.href,
      title,
      initialPage: Math.max(1, Math.trunc(page)),
    });
  return (
    <span className={inline ? "pdf-actions inline-pdf" : "pdf-actions"}>
      {asButton ? (
        <button className={className} onClick={read}>
          {children}
        </button>
      ) : (
        <a
          className={className}
          href={href}
          onClick={(e) => {
            if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
            e.preventDefault();
            read();
          }}
        >
          {children}
        </a>
      )}
      <DownloadPdf url={parsed.href} title={title} />
    </span>
  );
}
