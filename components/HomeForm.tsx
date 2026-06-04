"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function HomeForm() {
  const [slug, setSlug] = useState("");
  const router = useRouter();

  const go = () => {
    const s = slug.trim().toLowerCase()
      .replace(/[^a-z0-9-]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    if (s.length >= 2) router.push(`/${s}`);
  };

  return (
    <div className="newform">
      <input
        type="text"
        placeholder="ton-pseudo"
        value={slug}
        maxLength={24}
        onChange={(e) => setSlug(e.target.value)}
        onKeyDown={(e) => { if (e.key === "Enter") go(); }}
      />
      <button type="button" className="btn" onClick={go}>Ouvrir mon tableau</button>
    </div>
  );
}