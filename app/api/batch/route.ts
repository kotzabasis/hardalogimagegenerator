import JSZip from "jszip";
import { NextRequest } from "next/server";
import { buildOgUrl, sanitizeMeta, toSlug } from "@/lib/og";
import { PostMeta } from "@/lib/types";

function toOrigin(request: NextRequest): string {
  const origin = request.headers.get("origin");
  if (origin) {
    return origin;
  }

  const host = request.headers.get("host") ?? "localhost:3000";
  const proto = request.headers.get("x-forwarded-proto") ?? "http";
  return `${proto}://${host}`;
}

export async function POST(request: NextRequest) {
  let posts: PostMeta[] = [];

  try {
    const body = await request.json();
    if (!Array.isArray(body?.posts)) {
      return Response.json({ error: "posts must be an array" }, { status: 400 });
    }

    posts = body.posts.map((post: Partial<PostMeta>) => sanitizeMeta(post));
  } catch {
    return Response.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (posts.length === 0) {
    return Response.json({ error: "No posts provided" }, { status: 400 });
  }

  const origin = toOrigin(request);
  const zip = new JSZip();

  for (const post of posts) {
    const url = `${origin}${buildOgUrl("/api/og", post)}`;
    const response = await fetch(url);

    if (!response.ok) {
      return Response.json(
        {
          error: `Failed to generate image for: ${post.title}`
        },
        { status: 502 }
      );
    }

    const imageBuffer = await response.arrayBuffer();
    zip.file(`${toSlug(post.title)}.png`, imageBuffer);
  }

  const zipBinary = await zip.generateAsync({ type: "arraybuffer" });

  return new Response(zipBinary, {
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": 'attachment; filename="hardal-og-images.zip"'
    }
  });
}
