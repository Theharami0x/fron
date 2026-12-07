import { useEffect } from "react";
import { getMeta, applyMeta } from "../seo.js";

/** Sets page title / description when moving between pages in the browser. */
export function useSeo(pathname, ctx) {
  const siteUrl = typeof window === "undefined" ? "" : window.location.origin;
  const meta = getMeta(pathname, ctx, siteUrl);
  const sig = JSON.stringify([meta.title, meta.description, meta.robots, meta.path, meta.image]);
  useEffect(() => {
    applyMeta(meta, window.location.origin);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);
}
