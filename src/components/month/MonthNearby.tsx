import { useEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { geocodeOutward, geocodePostcode, isUkOutwardCode, isUkPostcode } from "@/lib/postcode";
import { MONTH_RADII, type MonthLocation, type MonthNearbyAction, type MonthRadius } from "@/lib/month-nearby";
import { trackLocationSet } from "@/lib/analytics";

const STORAGE_KEY = "renm-month-nearby";
export function MonthNearby({ point, radius, onChange }: {
  point: MonthLocation | null; radius: MonthRadius;
  onChange: (point: MonthLocation | null, radius: MonthRadius, action: MonthNearbyAction) => void;
}) {
  const [postcode, setPostcode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const request = useRef(0);
  useEffect(() => {
    try {
      const stored = JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "null");
      if (stored && typeof stored.postcode === "string" &&
        (isUkPostcode(stored.postcode) || isUkOutwardCode(stored.postcode)) &&
        Number.isFinite(stored.lat) && Number.isFinite(stored.lng) &&
        MONTH_RADII.includes(stored.radius)) {
        const restored = { postcode: stored.postcode, lat: stored.lat, lng: stored.lng };
        setPostcode(restored.postcode);
        onChange(restored, stored.radius, "restore");
      }
    } catch { /* Storage is optional. */ }
    setReady(true);
    // Restore once per mount; changes are saved below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!ready) return;
    try {
      if (point) sessionStorage.setItem(STORAGE_KEY, JSON.stringify({ ...point, radius }));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch { /* Filtering still works without storage. */ }
  }, [point, radius, ready]);

  useEffect(() => {
    if (ready) setPostcode(point?.postcode ?? "");
  }, [point, ready]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const q = postcode.trim();
    const token = ++request.current;
    setError(null);
    if (!isUkPostcode(q) && !isUkOutwardCode(q)) {
      setError("Enter a UK postcode, like LS1 4AP or M1.");
      return;
    }
    setBusy(true);
    const location = isUkPostcode(q) ? await geocodePostcode(q) : await geocodeOutward(q);
    if (token !== request.current) return;
    setBusy(false);
    if (!location) {
      setError("We couldn't find that postcode. Check it and try again.");
      return;
    }
    onChange(location, radius, "search");
    trackLocationSet("postcode", "monthly-list");
  }
  return (
    <form onSubmit={submit} className="space-y-3" aria-label="Find monthly races nearby">
      <h2 className="text-lg font-semibold">Races near you</h2>
      <div className="grid gap-3 sm:flex sm:items-end">
        <div className="sm:w-64">
          <label htmlFor="month-postcode" className="mb-1 block text-sm font-medium">UK postcode</label>
          <Input id="month-postcode" value={postcode} onChange={e => setPostcode(e.target.value)}
            placeholder="LS1 4AP or M1" autoComplete="postal-code" className="h-11"
            aria-invalid={!!error} aria-describedby={error ? "month-location-error" : undefined} />
        </div>
        <div>
          <label htmlFor="month-radius" className="mb-1 block text-sm font-medium">Within</label>
          <select id="month-radius" value={radius} onChange={e => onChange(point, Number(e.target.value) as MonthRadius, "radius")}
            className="h-11 w-full border border-input bg-background px-3 text-sm rounded-md focus-visible:outline-2 focus-visible:outline-ring">
            {MONTH_RADII.map(miles => <option key={miles} value={miles}>{miles} miles</option>)}
          </select>
        </div>
        <Button type="submit" className="h-11" disabled={!ready || busy}>{busy ? "Finding races…" : "Find races"}</Button>
        {point && <Button type="button" variant="outline" className="h-11" onClick={() => {
          request.current++; setBusy(false); setError(null); onChange(null, 25, "clear");
        }}>Clear</Button>}
      </div>
      {error && <p id="month-location-error" role="alert" className="text-sm text-destructive">{error}</p>}
    </form>
  );
}
