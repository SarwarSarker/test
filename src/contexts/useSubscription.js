"use client";

import { create } from "zustand";

export const useSubscriptionStore = create((set, get) => ({
    step: "msisdn",
    msisdn: "",
    pin: "",
    loading: false,
    error: null,

    setMsisdn: (v) => set({ msisdn: v }),
    setPin: (v) => set({ pin: v }),
    goToStep: (s) => set({ step: s, error: null }),

    submitMsisdn: async () => {
        const { msisdn } = get();
        if (!/^[0-9]{6,15}$/.test(msisdn)) {
            set({ error: "Invalid MSISDN format" });
            return;
        }
        set({ loading: true, error: null });
        await new Promise((r) => setTimeout(r, 700)); // mock API
        set({ loading: false, step: "pin" });
    },

    submitPin: async () => {
        const { pin } = get();
        if (!/^[0-9]{4,6}$/.test(pin)) {
            set({ error: "Invalid PIN" });
            return;
        }
        set({ loading: true, error: null });
        await new Promise((r) => setTimeout(r, 700)); // mock API
        set({ loading: false, step: "success" });
    },

    reset: () =>
        set({
            step: "msisdn",
            msisdn: "",
            pin: "",
            error: null,
        }),
}));
