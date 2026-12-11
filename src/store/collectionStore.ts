import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CollectionSort = "recent" | "name-asc" | "name-desc";
export type CollectionView = "grid" | "list";

/** รถ 1 คันในคอลเลกชัน = รุ่นรถ: เก็บแค่ ID ของยี่ห้อ + ID ของรุ่น (ชื่อ/รูปดึงจาก API ผ่าน TanStack Query) */
export interface SavedCar {
    makeId: number;
    modelId: number;
}

interface CollectionState {
    cars: SavedCar[];
    /** UI state ที่ต้องจำไว้ข้ามการโหลดหน้า */
    sort: CollectionSort;
    view: CollectionView;

    toggle: (car: SavedCar) => void;
    remove: (car: SavedCar) => void;
    clear: () => void;
    setSort: (sort: CollectionSort) => void;
    setView: (view: CollectionView) => void;
}

const SORTS: CollectionSort[] = ["recent", "name-asc", "name-desc"];
const VIEWS: CollectionView[] = ["grid", "list"];

// รถคันเดียวกัน = ยี่ห้อและรุ่นตรงกัน
export const isSameCar = (a: SavedCar, b: SavedCar): boolean => a.makeId === b.makeId && a.modelId === b.modelId;

// เช็กข้อมูลจาก localStorage ว่าเป็นรถที่ถูกต้อง (กันข้อมูลเพี้ยน/ถูกแก้มือ)
function isSavedCar(x: unknown): x is SavedCar {
    if (typeof x !== "object" || x === null) {
        return false;
    }
    const c = x as Record<string, unknown>;
    return Number.isInteger(c.makeId) && Number.isInteger(c.modelId) && Number(c.makeId) > 0 && Number(c.modelId) > 0;
}

export const useCollectionStore = create<CollectionState>()(
    persist(
        (set) => ({
            cars: [],
            sort: "recent",
            view: "grid",

            // กดครั้งแรก = บันทึก (ใหม่อยู่หน้าสุด → sort "เพิ่มล่าสุด" ไม่ต้องเก็บเวลา), กดซ้ำ = นำออก
            toggle: (car) =>
                set((s) => ({
                    cars: s.cars.some((c) => isSameCar(c, car))
                        ? s.cars.filter((c) => !isSameCar(c, car))
                        : [{ makeId: car.makeId, modelId: car.modelId }, ...s.cars],
                })),
            remove: (car) => set((s) => ({ cars: s.cars.filter((c) => !isSameCar(c, car)) })),
            clear: () => set({ cars: [] }),
            setSort: (sort) => set({ sort }),
            setView: (view) => set({ view }),
        }),
        {
            name: "carhub-collection",
            version: 2, // v1 เก็บเป็นยี่ห้อ → v2 เก็บเป็นรุ่นรถ
            // เก็บเฉพาะ ID + UI state ไม่เก็บ function หรือข้อมูลจาก API
            partialize: (s) => ({ cars: s.cars, sort: s.sort, view: s.view }),
            // ข้อมูลเวอร์ชันเก่า (ยี่ห้อ) แปลงเป็นรุ่นไม่ได้ → เริ่มคอลเลกชันใหม่ แต่จำ sort/view ไว้
            migrate: (persisted) => {
                const p = (persisted ?? {}) as Partial<CollectionState>;
                return { cars: [], sort: p.sort ?? "recent", view: p.view ?? "grid" };
            },
            merge: (persisted, current) => {
                const p = (persisted ?? {}) as Partial<CollectionState>;
                const cars = Array.isArray(p.cars) ? p.cars.filter(isSavedCar) : current.cars;
                return {
                    ...current,
                    // ตัดรถซ้ำออก
                    cars: cars.filter((c, i) => cars.findIndex((x) => isSameCar(x, c)) === i),
                    sort: p.sort && SORTS.includes(p.sort) ? p.sort : current.sort,
                    view: p.view && VIEWS.includes(p.view) ? p.view : current.view,
                };
            },
        },
    ),
);
