import { useQuery } from "@tanstack/react-query";
import { fetchMake } from "../api/vehicles";

export function useItem(id: number) {
    return useQuery({
        queryKey: ["makes", id],
        queryFn: () => fetchMake(id),
        enabled: Number.isInteger(id) && id > 0,
        staleTime: 1000 * 60 * 60,
    });
}
