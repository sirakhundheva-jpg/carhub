import { useQuery } from "@tanstack/react-query";
import { decodeVin } from "../api/vehicles";

export function isValidVin(vin: string): boolean {
    return /^[A-HJ-NPR-Z0-9]{17}$/.test(vin);
}

export function useDecodeVin(vin: string) {
    return useQuery({
        queryKey: ["vin", vin],
        queryFn: () => decodeVin(vin),
        enabled: isValidVin(vin),
        staleTime: Infinity,
    });
}
