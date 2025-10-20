"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";

// Load translation JSON directly
import { MSISDNForm } from "@/components/ksa/subscription/MSISDNForm";
import { PINForm } from "@/components/ksa/subscription/PINForm";
import { Success } from "@/components/ksa/subscription/Success";
import { useSubscriptionStore } from "@/contexts/useSubscription";
import ar from "@/locales/ar/subscription.json";
import en from "@/locales/en/subscription.json";

export default function SubscriptionPage() {
    const step = useSubscriptionStore((s) => s.step);
    const [locale, setLocale] = useState("en");
    const t = locale === "ar" ? ar : en;

    const isArabic = locale === "ar";

    return (
        <main
            dir={isArabic ? "rtl" : "ltr"}
            className={`min-h-screen flex items-center justify-center p-6 ${
                isArabic ? "text-right" : "text-left"
            }`}
        >
            <div className='w-full max-w-md bg-white rounded-2xl shadow p-6'>
                {/* Language Switcher */}
                <div
                    className={`flex justify-end mb-4 ${
                        isArabic ? "flex-row-reverse" : ""
                    }`}
                >
                    <button
                        onClick={() => setLocale(locale === "en" ? "ar" : "en")}
                        className='px-3 py-1 border rounded text-sm'
                    >
                        {locale === "en" ? "العربية" : "English"}
                    </button>
                </div>

                <h1 className='text-xl font-bold mb-2'>{t.title}</h1>
                <p className='text-gray-500 mb-6'>{t.subtitle}</p>

                <AnimatePresence mode='wait'>
                    {step === "msisdn" && (
                        <motion.div
                            key='msisdn'
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                        >
                            <MSISDNForm t={t} isArabic={isArabic} />
                        </motion.div>
                    )}

                    {step === "pin" && (
                        <motion.div
                            key='pin'
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -20 }}
                        >
                            <PINForm t={t} isArabic={isArabic} />
                        </motion.div>
                    )}

                    {step === "success" && (
                        <motion.div
                            key='success'
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ opacity: 0 }}
                        >
                            <Success t={t} isArabic={isArabic} />
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </main>
    );
}
