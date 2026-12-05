import { create } from "zustand";

type MyLandState = {
    isCreateMyLandModalOpen: boolean;
    openCreateMyLandModal: () => void;
    closeCreateMyLandModal: () => void;
};

export const useMyLandStore = create<MyLandState>((set) => ({
    isCreateMyLandModalOpen: false,
    openCreateMyLandModal: () => set({ isCreateMyLandModalOpen: true }),
    closeCreateMyLandModal: () => set({ isCreateMyLandModalOpen: false }),
}));
