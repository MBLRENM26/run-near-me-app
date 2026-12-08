import { createFileRoute } from "@tanstack/react-router";

// Admin-only preview of an organiser picture awaiting review. The session is
// checked on every request, so a copied address stops working at sign-out.
export const Route = createFileRoute("/api/admin/organiser-preview/$id")({
  server: {
    handlers: {
      GET: async ({ params }) => {
        const deny = (status: number) =>
          new Response(null, { status, headers: { "Cache-Control": "no-store" } });
        const { isAdminAuthenticated } = await import("@/lib/admin-session.server");
        if (!(await isAdminAuthenticated())) return deny(401);
        if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(params.id)) return deny(404);
        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { MEDIA_BUCKET } = await import("@/lib/organiser-pack.server");
        const item = await supabaseAdmin
          .from("organiser_pack_items").select("display_path").eq("id", params.id).maybeSingle();
        if (item.error || !item.data?.display_path) return deny(404);
        const file = await supabaseAdmin.storage.from(MEDIA_BUCKET).download(item.data.display_path);
        if (file.error || !file.data) return deny(404);
        return new Response(await file.data.arrayBuffer(), {
          status: 200,
          headers: {
            "Content-Type": file.data.type?.startsWith("image/") ? file.data.type : "application/octet-stream",
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
          },
        });
      },
    },
  },
});
