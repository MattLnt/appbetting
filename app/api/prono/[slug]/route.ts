import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { EMPTY_PRONO, normalizePronoData } from "@/lib/logic";

export const dynamic = "force-dynamic";

const SLUG_RE = /^[a-z0-9-]{2,24}$/;

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) {
    return NextResponse.json({ error: "Slug invalide" }, { status: 400 });
  }
  const prono = await prisma.prono.findUnique({ where: { slug } });
  return NextResponse.json({
    slug,
    data: prono ? normalizePronoData(prono.data) : EMPTY_PRONO,
    updatedAt: prono?.updatedAt ?? null,
  });
}

export async function PUT(
  req: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  if (!SLUG_RE.test(slug)) {
    return NextResponse.json({ error: "Slug invalide" }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "JSON invalide" }, { status: 400 });
  }

  const data = normalizePronoData(body);
  if (JSON.stringify(data).length > 200_000) {
    return NextResponse.json({ error: "Données trop volumineuses" }, { status: 413 });
  }

  const json = data as unknown as Prisma.InputJsonValue;

  const prono = await prisma.prono.upsert({
    where: { slug },
    create: { slug, data: json },
    update: { data: json },
  });

  return NextResponse.json({ ok: true, updatedAt: prono.updatedAt });
}