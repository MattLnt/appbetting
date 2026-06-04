import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { EMPTY_PRONO, normalizePronoData } from "@/lib/logic";
import Board from "@/components/Board";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9-]{2,24}$/;

export async function generateMetadata(
  { params }: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await params;
  return { title: `${slug} — CDM 2026 Pronos` };
}

export default async function PronoPage(
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) notFound();

  const prono = await prisma.prono.findUnique({ where: { slug } });
  const initial = prono ? normalizePronoData(prono.data) : EMPTY_PRONO;

  return <Board slug={slug} initial={initial} />;
}