import { useQuery } from "@tanstack/react-query";
import { fetchMakes } from "../api/vehicles";

export function useItems() {
    return useQuery({
        queryKey: ["makes"],
        queryFn: fetchMakes,
        staleTime: 1000 * 60 * 60,
    });
}
