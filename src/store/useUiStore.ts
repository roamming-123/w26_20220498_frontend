import { create } from 'zustand'

interface UiState {
  isWarmingUp: boolean
  setWarmingUp: (value: boolean) => void
}

export const useUiStore = create<UiState>((set) => ({
  isWarmingUp: false,
  setWarmingUp: (value) => set({ isWarmingUp: value }),
}))
