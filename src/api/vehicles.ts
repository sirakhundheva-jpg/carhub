import type { Make, MakeDetail, Model, VehicleType, VinDecodeResult, VpicResponse } from "../types/vehicle";

const BASE_URL = "https://vpic.nhtsa.dot.gov/api/vehicles";

async function getResults<T>(path: string): Promise<T[]> {
    const res = await fetch(`${BASE_URL}${path}?format=json`);
    if (!res.ok) {
        throw new Error(`Request failed: ${res.status}`);
    }
    const data = (await res.json()) as VpicResponse<T>;
    return data.Results;
}

export async function fetchMakes(): Promise<Make[]> {
    const makes = await getResults<Make>("/GetMakesForVehicleType/car");
    return makes.sort((a, b) => a.MakeName.localeCompare(b.MakeName));
}

export async function fetchMake(id: number): Promise<MakeDetail> {
    const [models, vehicleTypes] = await Promise.all([
        getResults<Model>(`/GetModelsForMakeId/${id}`),
        getResults<VehicleType>(`/GetVehicleTypesForMakeId/${id}`),
    ]);
    if (models.length === 0 && vehicleTypes.length === 0) {
        throw new Error(`Make ${id} not found`);
    }
    return {
        id,
        name: models[0]?.Make_Name ?? `Make #${id}`,
        models: models.sort((a, b) => a.Model_Name.localeCompare(b.Model_Name)),
        vehicleTypes,
    };
}

export async function decodeVin(vin: string): Promise<VinDecodeResult> {
    const results = await getResults<VinDecodeResult>(`/DecodeVinValues/${encodeURIComponent(vin)}`);
    const result = results[0];
    if (!result) {
        throw new Error("No result from VIN decoder");
    }
    return result;
}
