"use client";

import { useEffect, useState } from "react";
import { HEART, HEART_FILL } from "@/components/doodles";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

// Plain fetch keeps the whole Supabase library out of the public pages.
const api = (path: string, init?: RequestInit) =>
  fetch(`${SUPABASE_URL}/rest/v1/${path}`, {
    ...init,
    headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
  }).then((res) => {
    if (!res.ok) throw new Error(String(res.status));
    return res.json();
  });

/** Storage can be blocked in private windows; hearts then just aren't remembered. */
const store = {
  get: (key: string) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set: (key: string, value: string) => {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
};

export default function HeartButton({ postId, initialCount }: { postId: string; initialCount: number }) {
  const [count, setCount] = useState(initialCount);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setLiked(store.get(`heart:${postId}`) === "1");
    // The page is cached, so ask for the current number
    api(`posts?select=heart_count&id=eq.${postId}`)
      .then((rows) => rows[0] && setCount(rows[0].heart_count))
      .catch(() => {});
  }, [postId]);

  const toggle = async () => {
    setBusy(true);
    setFailed(false);
    const visitor = store.get("visitor") ?? crypto.randomUUID();
    store.set("visitor", visitor);
    try {
      const result = await api("rpc/toggle_heart", {
        method: "POST",
        body: JSON.stringify({ p_post: postId, p_visitor: visitor }),
      });
      setLiked(result.liked);
      setCount(result.count);
      store.set(`heart:${postId}`, result.liked ? "1" : "0");
    } catch {
      setFailed(true);
    }
    setBusy(false);
  };

  return (
    <div className="heart">
      <button type="button" onClick={toggle} disabled={busy} aria-pressed={liked} aria-label="Give this a heart">
        <svg viewBox="0 0 200 190" aria-hidden="true">
          <path className="heart-fill" d={HEART_FILL} pathLength={1} />
          <path d={HEART} />
        </svg>
      </button>
      <p aria-live="polite">
        {failed
          ? "That didn’t go through. Try again?"
          : count === 0
            ? "Be the first to leave a heart"
            : `${count} ${count === 1 ? "heart" : "hearts"}`}
      </p>
    </div>
  );
}
