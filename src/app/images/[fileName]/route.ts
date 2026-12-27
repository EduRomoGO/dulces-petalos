import { api } from "@/api";

export async function GET(
  _request: Request,
  { params }: RouteContext<"/images/[fileName]">,
) {
  const { fileName } = await params;
  const image = await api.images.get(fileName);

  if (!image.ok) {
    return new Response(null, {
      status: image.error.type === "not-found" ? 404 : 502,
    });
  }

  return new Response(image.data.bytes, {
    headers: {
      "Content-Type": image.data.contentType,
      "Cache-Control": "public, max-age=86400",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
