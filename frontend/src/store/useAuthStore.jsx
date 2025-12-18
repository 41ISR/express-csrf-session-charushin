import { create } from "zustand"

const API_URL = "http://localhost:3000"

export const useAuthStore = create((set, get) => ({
    user: undefined,
    csrfToken: undefined,
    fetchCsrfToken: async () => {
        const res = await fetch(`${API_URL}/csrf-token`, {
            credentials: "include"
        })
        if (!res.ok) {
            throw new Error("Не удалось получить CSRF токен")
        }
        const data = await res.json()
        set((state) => ({ ...state, csrfToken: data.csrfToken }))
        return data.csrfToken
    },
    checkAuth: async () => {
        try {
            const res = await fetch(`${API_URL}/auth/me`, {
                credentials: "include"
            })
            if (!res.ok) {
                set((state) => ({ ...state, user: undefined }))
                return
            }
            const data = await res.json()
            if (!data.logged) {
                set((state) => ({ ...state, user: undefined }))
                return
            }
            set((state) => ({ ...state, user: data.user }))
        } catch {
            set((state) => ({ ...state, user: undefined }))
        }
    },
    clearUser: () => {
        set((state) => ({ ...state, user: undefined, csrfToken: undefined }))
    },
    apiUrl: API_URL
}))