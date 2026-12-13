import { DownloadPdf, pdfUrl } from "./DocumentLink";
import workerURL from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { useEffect, useRef, useState } from "react";
import {
  BookOpen,
  FileText,
  X,
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight as PageNext,
  ExternalLink,
  Maximize2,
  Minimize2,
} from "lucide-react";
import * as pdfjsLib from "pdfjs-dist";
import type { PDFDocumentProxy } from "pdfjs-dist";
pdfjsLib.GlobalWorkerOptions.workerSrc = workerURL;
export default function Reader({
  url,
  title,
  initialPage,
  onClose,
}: {
  initialPage: number;
  url: string;
  title: string;
  onClose: () => void;
}) {
  const [canvas, setCanvas] = useState<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [availableWidth, setAvailableWidth] = useState(0);
  const [textView, setTextView] = useState(false);
  const [paragraphs, setParagraphs] = useState<string[] | null>(null);
  const [pixelRatio, setPixelRatio] = useState(window.devicePixelRatio || 1);
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  // Zoom is relative to the fitted page so rotation preserves the user's choice.
  const [zoom, setZoom] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [readerTheme, setReaderTheme] = useState<"light" | "sepia" | "dark">(
    "light",
  );
  const [isFullscreen, setIsFullscreen] = useState(false);
  const readerRef = useRef<HTMLElement | null>(null);
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const observer = new ResizeObserver(([entry]) => {
      setAvailableWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(stage);
    // A pinch first scales the existing page. Redraw when the gesture settles.
    const visual = window.visualViewport;
    let timer: number;
    const updateDensity = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        setPixelRatio((window.devicePixelRatio || 1) * (visual?.scale || 1));
      }, 120);
    };
    window.addEventListener("resize", updateDensity);
    visual?.addEventListener("resize", updateDensity);
    updateDensity();
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      window.removeEventListener("resize", updateDensity);
      visual?.removeEventListener("resize", updateDensity);
    };
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () =>
      setIsFullscreen(document.fullscreenElement === readerRef.current);
    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () =>
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
  }, []);

  useEffect(() => {
    const dialog = readerRef.current;
    if (!dialog) return;
    const previousOverflow = document.body.style.overflow;
    const previouslyFocused =
      document.activeElement instanceof HTMLElement
        ? document.activeElement
        : null;
    document.body.style.overflow = "hidden";
    const getFocusable = () =>
      Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getAttribute("aria-hidden") !== "true");
    const focusables = getFocusable();
    (focusables[0] ?? dialog).focus();
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== "Tab") return;
      const items = getFocusable();
      if (!items.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      if (
        event.shiftKey &&
        (document.activeElement === first ||
          !dialog.contains(document.activeElement) ||
          !items.includes(document.activeElement as HTMLElement))
      ) {
        event.preventDefault();
        last.focus();
      } else if (
        !event.shiftKey &&
        (document.activeElement === last ||
          !dialog.contains(document.activeElement) ||
          !items.includes(document.activeElement as HTMLElement))
      ) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused?.isConnected)
        previouslyFocused.focus({ preventScroll: true });
    };
  }, [onClose]);

  const toggleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await readerRef.current?.requestFullscreen();
    } catch {
      /* Fullscreen can be unavailable in some embedded browsers. */
    }
  };

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    setPdf(null);
    setPage(initialPage);
    setPageCount(0);
    const sourceUrl = url.includes("drive.google.com/file/d/")
      ? "https://drive.google.com/uc?export=download&id=" +
        (url.match(/\/d\/([^/]+)/)?.[1] ?? "")
      : pdfUrl(url);
    const task = pdfjsLib.getDocument({
      url: sourceUrl,
      withCredentials: false,
    });
    task.promise
      .then((doc) => {
        if (cancelled) {
          void doc.destroy();
          return;
        }
        setPdf(doc);
        setPageCount(doc.numPages);
        setPage(Math.max(1, Math.min(doc.numPages, initialPage)));
        setLoading(false);
      })
      .catch((err) => {
        if (!cancelled) {
          setLoading(false);
          setError(
            err instanceof Error
              ? err.message
              : "The PDF could not be loaded. The source may block cross-origin reading.",
          );
        }
      });
    return () => {
      cancelled = true;
      void task.destroy();
    };
  }, [url, initialPage]);

  useEffect(() => {
    if (!pdf || !canvas || !availableWidth) return;
    let cancelled = false;
    let renderTask: { cancel: () => void; promise: Promise<unknown> } | null =
      null;
    pdf
      .getPage(page)
      .then((pdfPage) => {
        if (cancelled) return;
        const original = pdfPage.getViewport({ scale: 1 });
        const fit = Math.min(availableWidth / original.width, 1.5);
        const viewport = pdfPage.getViewport({ scale: fit * zoom });
        const { width, height } = viewport;
        // Keep a single page within mobile canvas limits, even at maximum zoom.
        const density = Math.min(
          pixelRatio,
          Math.sqrt(12_000_000 / (width * height)),
          8192 / Math.max(width, height),
        );
        canvas.width = Math.max(1, Math.floor(width * density));
        canvas.height = Math.max(1, Math.floor(height * density));
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        const context = canvas.getContext("2d", { alpha: false });
        if (!context) throw new Error("The browser could not draw this PDF.");
        renderTask = pdfPage.render({
          canvasContext: context,
          viewport,
          transform: [canvas.width / width, 0, 0, canvas.height / height, 0, 0],
        });
        return renderTask.promise.catch((err) => {
          if (!cancelled && err?.name !== "RenderingCancelledException")
            setError(
              err instanceof Error
                ? err.message
                : "Unable to render this page.",
            );
        });
      })
      .catch((err) => {
        if (!cancelled) setError(String(err));
      });
    return () => {
      cancelled = true;
      renderTask?.cancel();
    };
  }, [pdf, page, zoom, canvas, availableWidth, pixelRatio]);

  useEffect(() => {
    if (!pdf || !textView) return;
    let active = true;
    setParagraphs(null);
    async function readText(doc: PDFDocumentProxy) {
      const pdfPage = await doc.getPage(page);
      const content = await pdfPage.getTextContent();
      const blocks: string[] = [];
      let line = "";
      let lastY: number | undefined;
      for (const item of content.items) {
        if (!("str" in item)) continue;
        if (!item.str.trim()) {
          if (item.str || item.hasEOL) line += " ";
          continue;
        }
        const y = item.transform[5];
        if (
          lastY !== undefined &&
          Math.abs(y - lastY) > Math.max(1, item.height) * 1.65 &&
          line.trim()
        ) {
          blocks.push(line.trim());
          line = "";
        }
        line += item.str;
        if (item.hasEOL) line += " ";
        lastY = y;
      }
      if (line.trim()) blocks.push(line.trim());
      if (active) setParagraphs(blocks);
    }
    void readText(pdf).catch(() => {
      if (active) setParagraphs([]);
    });
    return () => {
      active = false;
    };
  }, [pdf, page, textView]);

  const usingDriveFallback = Boolean(
    error && url.includes("drive.google.com/file/d/"),
  );

  return (
    <div className="reader-backdrop" role="presentation" onClick={onClose}>
      <section
        ref={readerRef}
        className={
          "pdf-reader" + (isFullscreen ? " pdf-reader-fullscreen" : "")
        }
        role="dialog"
        aria-modal="true"
        aria-label={"JUTSYL PDF reader: " + title}
        onClick={(e) => e.stopPropagation()}
      >
        <header className="pdf-reader-toolbar">
          <div className="pdf-reader-title">
            <BookOpen size={19} />
            <div>
              <strong>JUTSYL Reader</strong>
              <span>{title}</span>
            </div>
          </div>
          <div className="pdf-reader-controls">
            <div className="reader-theme-tools" aria-label="Reader background">
              <button
                className={
                  "reader-tool reader-theme-choice" +
                  (readerTheme === "light" ? " selected" : "")
                }
                onClick={() => setReaderTheme("light")}
                title="Light background"
              >
                Light
              </button>
              <button
                className={
                  "reader-tool reader-theme-choice" +
                  (readerTheme === "sepia" ? " selected" : "")
                }
                onClick={() => setReaderTheme("sepia")}
                title="Sepia background"
              >
                Sepia
              </button>
              <button
                className={
                  "reader-tool reader-theme-choice" +
                  (readerTheme === "dark" ? " selected" : "")
                }
                onClick={() => setReaderTheme("dark")}
                title="Dark background"
              >
                Dark
              </button>
            </div>
            {!usingDriveFallback && (
              <>
                <button
                  className="reader-tool"
                  aria-pressed={textView}
                  onClick={() => setTextView((value) => !value)}
                >
                  Text view
                </button>
                <button
                  className="reader-tool"
                  onClick={() => setZoom((z) => Math.max(0.5, z - 0.25))}
                  disabled={zoom <= 0.5}
                  aria-label="Zoom out"
                >
                  <ZoomOut size={17} />
                </button>
                <button
                  className="reader-tool"
                  onClick={() => setZoom(1)}
                  aria-label={
                    textView ? "Reset text size" : "Reset to fit page width"
                  }
                  title={textView ? "Reset text size" : "Fit page width"}
                >
                  {Math.round(zoom * 100)}%
                </button>
                <button
                  className="reader-tool"
                  onClick={() => setZoom((z) => Math.min(4, z + 0.25))}
                  disabled={zoom >= 4}
                  aria-label="Zoom in"
                >
                  <ZoomIn size={17} />
                </button>
              </>
            )}
            <button
              className="reader-tool"
              onClick={toggleFullscreen}
              title={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}{" "}
              {isFullscreen ? "Exit" : "Fullscreen"}
            </button>
            <a
              className="reader-tool"
              href={url + "#page=" + page}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink size={16} /> Source
            </a>
            <DownloadPdf url={url} title={title} />
            <button className="reader-tool" onClick={onClose}>
              <X size={18} /> Close
            </button>
          </div>
        </header>
        {!usingDriveFallback && (
          <div className="pdf-reader-pagebar">
            <button
              className="reader-tool"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              <ChevronLeft size={16} /> Previous
            </button>
            <span>
              {pageCount
                ? "Page " + page + " of " + pageCount
                : "Loading pages…"}
            </span>
            <button
              className="reader-tool"
              disabled={!pageCount || page >= pageCount}
              onClick={() => setPage((p) => p + 1)}
            >
              Next <PageNext size={16} />
            </button>
          </div>
        )}
        <div
          ref={stageRef}
          className={"pdf-reader-stage reader-theme-" + readerTheme}
        >
          {loading ? (
            <div className="reader-message">Loading PDF…</div>
          ) : error ? (
            url.includes("drive.google.com/file/d/") ? (
              <div className="reader-drive-fallback">
                <div className="reader-drive-notice">
                  <strong>Using Google Drive embedded preview</strong>
                  <span>
                    Direct PDF loading was blocked, so the document is displayed
                    through Google Drive.
                  </span>
                </div>
                <iframe
                  title={"PDF preview: " + title}
                  src={url}
                  className="reader-drive-frame"
                  allow="autoplay"
                />
              </div>
            ) : (
              <div className="reader-error">
                <FileText size={28} />
                <strong>Could not load this PDF</strong>
                <p>{error}</p>
                <a
                  className="filter active-filter"
                  href={url + "#page=" + page}
                  target="_blank"
                  rel="noreferrer"
                >
                  Open source
                </a>
              </div>
            )
          ) : textView ? (
            <article
              className="reader-text"
              aria-label={"Text of page " + page}
              style={{ fontSize: Math.max(16, 20 * zoom) + "px" }}
            >
              {paragraphs === null ? (
                <p>Loading page text…</p>
              ) : paragraphs.length ? (
                paragraphs.map((part, index) => (
                  <p key={index} dir="auto">
                    {part}
                  </p>
                ))
              ) : (
                <p>
                  No readable text on this page. Switch off Text view to see the
                  original.
                </p>
              )}
            </article>
          ) : (
            <canvas
              ref={setCanvas}
              className="pdf-page-canvas"
              aria-label={"Page " + page}
            />
          )}
        </div>
        <footer className="pdf-reader-footer">
          <span>
            {url.startsWith("./resources/")
              ? "Rendered by PDF.js · JUTSYL"
              : "Rendered by PDF.js · Opened source document"}
          </span>
          <button className="reader-tool" onClick={onClose}>
            Back to library
          </button>
        </footer>
      </section>
    </div>
  );
}
