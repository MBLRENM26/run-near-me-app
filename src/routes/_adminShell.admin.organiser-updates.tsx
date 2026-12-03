import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  addOrganiserPackItem, createOrganiserPack, decideHeldOrganiserPicture, finalizeOrganiserPack, listOrganiserPacks,
  readOrganiserPackItem, searchPackEvents, settleHeldOrganiserFact, undoOrganiserPack, type PackView,
} from "@/lib/organiser-pack.functions";

const packsQuery = { queryKey: ["admin", "organiser-updates"], queryFn: () => listOrganiserPacks() };
export const Route = createFileRoute("/_adminShell/admin/organiser-updates")({
  head: () => ({ meta: [
    { title: "Organiser updates — Running Events Near Me" },
    { name: "description", content: "Private: material sent by race organisers." },
    { property: "og:title", content: "Organiser updates — Running Events Near Me" },
    { property: "og:description", content: "Private: material sent by race organisers." },
    { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    { name: "robots", content: "noindex, nofollow" },
  ] }),
  loader: ({ context }) => context.queryClient.ensureQueryData(packsQuery),
  errorComponent: ({ error }: { error: unknown }) => <p role="alert" className="text-destructive">{error instanceof Error ? error.message : "Could not load organiser updates"}</p>,
  notFoundComponent: () => <p>Not found.</p>,
  component: OrganiserUpdatesPage,
});

const LABELS: Record<string, string> = {
  start_time: "Start", chip_timed: "Chip timed", course_profile: "Course", total_climb_m: "Climb", surface: "Surface", laps: "Laps", cut_off: "Cut-off", min_age: "Min age",
  wheelchair_friendly: "Wheelchairs", buggy_friendly: "Buggies", dogs_allowed: "Dogs", canicross: "Canicross", parking: "Parking", public_transport: "Public transport", ugr_licence: "Licence",
  medal: "Medal", tshirt: "T-shirt", charity: "Charity", fun_run: "Fun run", on_the_day: "At the venue", organiser_words: "From the organiser",
  race_date: "Race date", venue: "Venue", entry_link: "Entry link", entries_status: "Entries",
};
const DECISION: Record<string, string> = { published: "Published", held: "Held for you", never: "Not shown", dropped: "Left out", confirmed: "Already correct", read: "Read", pending: "Waiting" };

/** Shrinks a picture in the browser so pages stay fast; the original is kept privately as sent. */
async function displayCopy(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale)), height = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width; canvas.height = height;
  canvas.getContext("2d")?.drawImage(bitmap, 0, 0, width, height);
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/webp", 0.85));
  if (!blob) throw new Error(`Could not prepare ${file.name}`);
  return { blob, width, height };
}

function DropBox() {
  const qc = useQueryClient();
  const search = useServerFn(searchPackEvents), create = useServerFn(createOrganiserPack), add = useServerFn(addOrganiserPackItem);
  const read = useServerFn(readOrganiserPackItem), finalize = useServerFn(finalizeOrganiserPack);
  const [q, setQ] = useState("");
  const [race, setRace] = useState<{ id: string; name: string; date_from: string | null } | null>(null);
  const [note, setNote] = useState("");
  const [sender, setSender] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [progress, setProgress] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const results = useMutation({ mutationFn: (term: string) => search({ data: { q: term } }) });
  const send = useMutation({
    mutationFn: async () => {
      if (!race) throw new Error("Choose the race first");
      if (!files.length && note.trim().length < 20) throw new Error("Paste the organiser’s message (at least 20 characters), or add a file.");
      setProgress("Saving…");
      const { packId, itemIds } = await create({ data: { eventId: race.id, note, sender } });
      const ids = [...itemIds];
      for (const [i, file] of files.entries()) {
        setProgress(`Uploading ${i + 1} of ${files.length}…`);
        const form = new FormData();
        form.set("packId", packId); form.set("file", file);
        if (file.type.startsWith("image/")) {
          const copy = await displayCopy(file);
          form.set("display", new File([copy.blob], "display.webp", { type: "image/webp" }));
          form.set("width", String(copy.width)); form.set("height", String(copy.height));
        }
        ids.push((await add({ data: form })).itemId);
      }
      for (const [i, itemId] of ids.entries()) {
        setProgress(`Reading ${i + 1} of ${ids.length}…`);
        await read({ data: { itemId } });
      }
      setProgress("Checking and publishing…");
      await finalize({ data: { packId } });
    },
    onSuccess: () => { setProgress("Done."); setFiles([]); setNote(""); setSender(""); setRace(null); setQ(""); return qc.invalidateQueries({ queryKey: packsQuery.queryKey }); },
    onError: () => setProgress(""),
  });
  return (
    <section className="rounded-xl border border-border bg-card p-5 space-y-4">
      <h2 className="text-lg font-semibold">Add what an organiser sent</h2>
      {race ? (
        <p className="text-sm">Race: <span className="font-medium">{race.name}</span>{race.date_from ? ` · ${race.date_from}` : ""}{" "}
          <button type="button" className="underline text-primary" onClick={() => setRace(null)}>Change</button></p>
      ) : (
        <div className="space-y-2">
          <form className="flex gap-2" onSubmit={(e) => { e.preventDefault(); if (q.trim().length >= 2) results.mutate(q); }}>
            <label className="sr-only" htmlFor="race-search">Race name</label>
            <input id="race-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Race name" className="flex-1 rounded-md border border-input bg-background px-3 py-2 text-sm" />
            <Button type="submit" variant="outline" disabled={results.isPending}>Find race</Button>
          </form>
          {results.data && (results.data.length ? (
            <ul className="divide-y divide-border rounded-md border border-border">
              {results.data.map((r) => (
                <li key={r.id}><Button type="button" variant="ghost" className="w-full h-auto justify-start whitespace-normal px-3 py-2 text-left text-sm" onClick={() => { setRace(r); setSubmissionError(""); }}>{r.name} · {r.date_from ?? "date unknown"}{r.town ? ` · ${r.town}` : ""}</Button></li>
              ))}
            </ul>
          ) : <p className="text-sm text-muted-foreground">No race found.</p>)}
          {results.error && <p role="alert" className="text-sm text-destructive">{results.error.message}</p>}
        </div>
      )}
      <div>
        <label htmlFor="pack-note" className="text-sm font-medium">Their message (optional)</label>
        <textarea id="pack-note" value={note} onChange={(e) => { setNote(e.target.value); setSubmissionError(""); }} rows={4} placeholder="Paste the email text" className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      </div>
      <div>
        <label htmlFor="pack-sender" className="text-sm font-medium">Who sent it (optional, private)</label>
        <input id="pack-sender" value={sender} onChange={(e) => setSender(e.target.value)} className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
      </div>
      <div>
        <label htmlFor="pack-files" className="text-sm font-medium">Files</label>
        <input id="pack-files" type="file" multiple accept="image/png,image/jpeg,image/webp,.docx,.txt,.pdf" onChange={(e) => { setFiles(Array.from(e.target.files ?? [])); setSubmissionError(""); }} className="mt-1 block w-full text-sm" />
        {files.length > 0 && <p className="mt-1 text-xs text-muted-foreground">{files.map((f) => f.name).join(", ")}</p>}
      </div>
      <div className="flex items-center gap-3">
        <Button onClick={() => {
          if (!race) { setSubmissionError("Choose the race from the search results first."); return; }
          if (!files.length && note.trim().length < 20) { setSubmissionError("Paste the organiser’s message (at least 20 characters), or add a file."); return; }
          setSubmissionError("");
          send.mutate();
        }} disabled={send.isPending}>Read and publish</Button>
        {progress && <p role="status" className="text-sm text-muted-foreground">{progress}</p>}
      </div>
      {submissionError && <p role="alert" className="text-sm text-destructive">{submissionError}</p>}
      {send.error && <p role="alert" className="text-sm text-destructive">{send.error.message}</p>}
    </section>
  );
}

function Pack({ pack }: { pack: PackView }) {
  const qc = useQueryClient();
  const undo = useServerFn(undoOrganiserPack), decide = useServerFn(decideHeldOrganiserPicture), settle = useServerFn(settleHeldOrganiserFact);
  const refresh = () => qc.invalidateQueries({ queryKey: packsQuery.queryKey });
  const undoM = useMutation({ mutationFn: () => undo({ data: { packId: pack.id } }), onSuccess: refresh });
  const decideM = useMutation({ mutationFn: (v: { itemId: string; action: "photo" | "logo" | "banner" | "discard" }) => decide({ data: v }), onSuccess: refresh });
  const settleM = useMutation({ mutationFn: (factId: string) => settle({ data: { factId } }), onSuccess: refresh });
  const shown = pack.facts.filter((f) => f.decision !== "dropped");
  return (
    <article className="rounded-xl border border-border bg-card p-5 space-y-4">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{pack.event.slug ? <Link to="/events/$slug" params={{ slug: pack.event.slug }} className="hover:underline">{pack.event.name}</Link> : pack.event.name}</h3>
          <p className="text-xs text-muted-foreground">{new Date(pack.createdAt).toLocaleDateString("en-GB")} · {pack.status === "processed" ? "Published" : pack.status === "reversed" ? "Undone" : "Not finished"}{pack.sender ? ` · ${pack.sender}` : ""}</p>
        </div>
        {pack.status === "processed" && <Button variant="outline" size="sm" onClick={() => undoM.mutate()} disabled={undoM.isPending}>Undo this update</Button>}
      </header>
      {(undoM.error ?? decideM.error ?? settleM.error) && <p role="alert" className="text-sm text-destructive">{(undoM.error ?? decideM.error ?? settleM.error)?.message}</p>}
      {pack.items.length > 0 && (
        <ul className="grid gap-3 sm:grid-cols-2">
          {pack.items.map((i) => (
            <li key={i.id} className="flex gap-3 rounded-md border border-border p-3">
              {i.previewUrl && <img src={i.previewUrl} alt="" loading="lazy" className="size-16 shrink-0 rounded object-cover bg-muted" />}
              <div className="min-w-0 text-sm">
                <p className="truncate font-medium">{i.filename}</p>
                <p className={i.decision === "held" ? "font-medium text-destructive" : "text-muted-foreground"}>{DECISION[i.decision] ?? i.decision}</p>
                {i.reason && <p className="text-xs text-muted-foreground">{i.reason}</p>}
                {i.decision === "held" && i.kind === "image" && pack.status === "processed" && (
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Button size="sm" variant="outline" onClick={() => decideM.mutate({ itemId: i.id, action: "photo" })}>Show as photo</Button>
                    <Button size="sm" variant="outline" onClick={() => decideM.mutate({ itemId: i.id, action: "discard" })}>Leave out</Button>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
      {shown.length > 0 && (
        <table className="w-full text-sm">
          <tbody>
            {shown.map((f) => (
              <tr key={f.id} className="border-t border-border align-top">
                <td className="py-2 pr-3 font-medium whitespace-nowrap">{LABELS[f.field] ?? f.field}</td>
                <td className="py-2 pr-3">{f.value}<span className="block text-xs text-muted-foreground">{f.reason}</span></td>
                <td className={`py-2 whitespace-nowrap ${f.decision === "held" ? "font-medium text-destructive" : "text-muted-foreground"}`}>
                  {DECISION[f.decision] ?? f.decision}
                  {f.decision === "held" && <button type="button" className="ml-2 underline text-primary" onClick={() => settleM.mutate(f.id)}>Done</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </article>
  );
}

function OrganiserUpdatesPage() {
  const { data } = useSuspenseQuery(packsQuery);
  const held = data.filter((p) => p.status === "processed").reduce((n, p) => n + p.items.filter((i) => i.decision === "held").length + p.facts.filter((f) => f.decision === "held").length, 0);
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold">Organiser updates</h1>
        <p className="mt-1 text-sm text-muted-foreground">Read and published automatically. {held > 0 ? `${held} held for you.` : "Nothing held for you."}</p>
      </div>
      <DropBox />
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Recent updates</h2>
        {data.length === 0 ? <p className="text-sm text-muted-foreground">None yet.</p> : data.map((p) => <Pack key={p.id} pack={p} />)}
      </section>
    </div>
  );
}
