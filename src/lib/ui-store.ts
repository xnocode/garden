import { create } from "zustand";

interface UIState {
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  toggleSearch: () => void;
  mobileNavOpen: boolean;
  setMobileNavOpen: (open: boolean) => void;
  readerMode: boolean;
  setReaderMode: (on: boolean) => void;
  toggleReaderMode: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  searchOpen: false,
  setSearchOpen: (open) => set({ searchOpen: open }),
  toggleSearch: () => set((s) => ({ searchOpen: !s.searchOpen })),
  mobileNavOpen: false,
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  readerMode: false,
  setReaderMode: (on) => set({ readerMode: on }),
  toggleReaderMode: () => set((s) => ({ readerMode: !s.readerMode })),
}));
