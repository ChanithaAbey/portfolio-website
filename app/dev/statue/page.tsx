import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DevStatue } from "./DevStatue";

export const metadata: Metadata = { title: "Statue", robots: { index: false, follow: false } };

/**
 * Development only: one 3D statue at a fixed pose on a transparent page.
 * scripts/render-3d-posters.mjs screenshots it to make the flat fallback, so
 * the fallback and the model are the same statue in the same light.
 *   /dev/statue?model=athena&look=day&yaw=-14&w=420&h=760
 */
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const q = await searchParams;
  return (
    <DevStatue
      model={q.model ?? "athena"}
      look={q.look === "night" || q.look === "blue" ? q.look : "day"}
      yaw={Number(q.yaw ?? 0)}
      w={Number(q.w ?? 420)}
      h={Number(q.h ?? 760)}
      bg={q.bg}
    />
  );
}
