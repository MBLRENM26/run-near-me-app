import { createFileRoute } from "@tanstack/react-router";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

// Serves only pictures that passed the organiser rules and have not been taken down.
export const Route = createFileRoute("/api/public/media/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        if (!UUID.test(params.id)) return new Response("Not found", { status: 404 });
        const { supabaseAdmin: db } = await import("@/integrations/supabase/client.server");
        const { data: media } = await db.from("event_media").select("public_path").eq("id", params.id).is("removed_at", null).maybeSingle();
        if (!media) return new Response("Not found", { status: 404 });
        const file = await db.storage.from("event-media").download(media.public_path);
        if (file.error) return new Response("Not found", { status: 404 });
        return new Response(file.data, { headers: { "Content-Type": "image/webp", "Cache-Control": "public, max-age=3600, s-maxage=86400", "X-Content-Type-Options": "nosniff" } });
      },
    },
  },
});
