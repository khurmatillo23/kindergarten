import { create } from 'zustand'

type AppState = {
  userId?: string
  role?: 'PARENT' | 'SCHOOL_ADMIN' | 'PLATFORM_ADMIN'
  setUser: (id?: string, role?: AppState['role']) => void
}

export const useAppStore = create<AppState>((set) => ({
  userId: undefined,
  role: undefined,
  setUser: (id, role) => set({ userId: id, role })
}))



