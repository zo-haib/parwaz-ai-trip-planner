import { useCallback, useEffect, useState } from "react";
import * as api from "@/services/api";
import { ApiError } from "@/services/api";
import type { TripSummary } from "@/types/trip";

export function useTrips(page = 1, pageSize = 20) {
  const [trips, setTrips] = useState<TripSummary[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.getTrips(page, pageSize);
      setTrips(res.items);
      setTotal(res.meta.total);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Couldn't load your trips.");
    } finally {
      setLoading(false);
    }
  }, [page, pageSize]);

  useEffect(() => {
    load();
  }, [load]);

  const remove = useCallback(async (id: string) => {
    await api.deleteTrip(id);
    setTrips((prev) => prev.filter((t) => t.id !== id));
    setTotal((prev) => prev - 1);
  }, []);

  return { trips, total, loading, error, reload: load, remove };
}
