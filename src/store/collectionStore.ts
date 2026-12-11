import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CollectionSort = "recent" | "name-asc" | "name-desc";
export type CollectionView = "grid" | "list";

interface CollectionState {
    /** เก็บเฉพาะ Make ID (ข้อมูลรายละเอียดดึงจาก API ผ่าน TanStack Query) */
    ids: number[];
    /** UI state ที่ต้องจำไว้ข้ามการโหลดหน้า */
    sort: CollectionSort;
    view: CollectionView;

    toggle: (id: number) => void;
    remove: (id: number) => void;
    clear: () => void;
    setSort: (sort: CollectionSort) => void;
    setView: (view: CollectionView) => void;
}

const SORTS: CollectionSort[] = ["recent", "name-asc", "name-desc"];
const VIEWS: CollectionView[] = ["grid", "list"];

export const useCollectionStore = create<CollectionState>()(
    persist(
        (set) => ({
            ids: [],
            sort: "recent",
            view: "grid",

            // รายการใหม่อยู่หน้าสุด เพื่อให้ sort "เพิ่มล่าสุด" ทำได้โดยไม่ต้องเก็บ timestamp
            toggle: (id) =>
                set((s) => ({
                    ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [id, ...s.ids],
                })),
            remove: (id) => set((s) => ({ ids: s.ids.filter((x) => x !== id) })),
            clear: () => set({ ids: [] }),
            setSort: (sort) => set({ sort }),
            setView: (view) => set({ view }),
        }),
        {
            name: "carhub-collection",
            version: 1,
            // เก็บเฉพาะ ID + UI state ไม่เก็บ function หรือข้อมูลจาก API
            partialize: (s) => ({ ids: s.ids, sort: s.sort, view: s.view }),
            // กันข้อมูลใน localStorage เพี้ยน/ถูกแก้มือ
            merge: (persisted, current) => {
                const p = (persisted ?? {}) as Partial<CollectionState>;
                return {
                    ...current,
                    ids: Array.isArray(p.ids)
                        ? [...new Set(p.ids.filter((x): x is number => Number.isInteger(x) && x > 0))]
                        : current.ids,
                    sort: p.sort && SORTS.includes(p.sort) ? p.sort : current.sort,
                    view: p.view && VIEWS.includes(p.view) ? p.view : current.view,
                };
            },
        },
    ),
);
