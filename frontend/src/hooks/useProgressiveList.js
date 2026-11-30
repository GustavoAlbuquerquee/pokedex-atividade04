import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PAGE_SIZE } from "../config/appConfig";

export default function useProgressiveList(list, pageSize = PAGE_SIZE) {
  const [limit, setLimit] = useState(pageSize);
  const [shownList, setShownList] = useState(list);
  const sentinelRef = useRef(null);

  if (shownList !== list) {
    setShownList(list);
    setLimit(pageSize);
  }

  const visible = useMemo(() => list.slice(0, limit), [list, limit]);
  const hasMore = limit < list.length;

  const loadMore = useCallback(() => {
    setLimit((current) => Math.min(current + pageSize, list.length));
  }, [pageSize, list.length]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) loadMore();
      },
      { rootMargin: "600px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loadMore]);

  return {
    visible,
    hasMore,
    loadMore,
    sentinelRef,
    shown: visible.length,
    total: list.length,
  };
}
