"use client";

import dynamic from "next/dynamic";
import { useRef, useState } from "react";
import type { Drive, Look } from "@/components/three/StatueModel";

const StatueModel = dynamic(() => import("@/components/three/StatueModel"), { ssr: false });

export function DevStatue({ model, look, yaw, w, h, bg }: { model: string; look: Look; yaw: number; w: number; h: number; bg?: string }) {
  const drive = useRef<Drive>({ progress: 0, px: 0, py: 0 });
  const [ready, setReady] = useState(false);
  return (
    <div style={{ minHeight: "100vh", display: "grid", placeItems: "center" }}>
      {/* Only the statue: no site chrome, ground or grain in the render. */}
      <style>{`
        html, body, [data-ground] { background: ${bg ?? "transparent"} !important; }
        html::before, html::after, body::before, body::after, nextjs-portal { display: none !important; }
        body * { visibility: hidden !important; }
        #statue, #statue * { visibility: visible !important; }
      `}</style>
      <div id="statue" data-ready={ready ? "" : undefined} style={{ width: w, height: h }}>
        <StatueModel url={`/models/${model}.glb`} look={look} drive={drive} pose={{ from: yaw, to: yaw, follow: 0 }} onReady={() => setReady(true)} />
      </div>
    </div>
  );
}
