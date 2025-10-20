"use client";

import { MSISDNForm } from "@/components/ksa/subscription/MSISDNForm";
import { PINForm } from "@/components/ksa/subscription/PINForm";
import { Success } from "@/components/ksa/subscription/Success";
import { useSubscriptionStore } from "@/contexts/useSubscription.v2";
import ar from "@/locales/ar/subscription.json";
import en from "@/locales/en/subscription.json";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

// workable version

export default function SubscriptionPage() {
    const {
        tpayReady,
        loading,
        error,
        loadTpayJs,
        loadPlans,
        loadOperators,
        step,
        reset,
    } = useSubscriptionStore();

    const [locale, setLocale] = useState("ar");
    const t = locale === "ar" ? ar : en;
    const isArabic = locale === "ar";

    // Memoize loadTpayJs call to avoid unnecessary reruns
    const initTpayJs = useCallback(() => {
        loadTpayJs();
    }, [loadTpayJs]);

    useEffect(() => {
        reset();
    }, [reset]);

    useEffect(() => {
        initTpayJs();
        loadPlans();
        loadOperators();
    }, [initTpayJs, loadPlans, loadOperators]);

    // if (loading) {
    //     return (
    //         <div className='min-h-screen flex items-center justify-center p-6 text-white'>
    //             Loading payment gateway...
    //         </div>
    //     );
    // }

    // if (error) {
    //     return (
    //         <div className='min-h-screen flex items-center justify-center p-6 text-red-500'>
    //             Error loading gateway: {error}
    //         </div>
    //     );
    // }

    if (!tpayReady) {
        return (
            <div className='min-h-screen flex items-center justify-center p-6 text-white'>
                Preparing payment gateway...
            </div>
        );
    }

    return (
        <main dir={isArabic ? "rtl" : "ltr"}>
            {/* 🟦 Banner Section */}
            <div className="bg-[url('/assets/images/banner_spa.png')] h-[190px] bg-cover bg-no-repeat relative w-full">
                <Image
                    src='/assets/images/logo_spa.png'
                    width={175}
                    height={100}
                    alt='logo_spa'
                    className='absolute bottom-6 left-1/2 transform -translate-x-1/2 h-[100px]'
                />
            </div>
            {/* <div className='flex flex-col gap-2 mb-4 px-4 pt-5 pb-2 '>
                <p className='text-sm text-[#FFFFFF4D] font-poppins text-justify mb-2'>
                    Test your knowledge and challenge your mind with QuizMuiz -
                    the ultimate quiz gaming experience! Whether you&apos;re a
                    trivia enthusiast or a curious learner, QuizMuiz offers
                    exciting challenges that keep you engaged and entertained.
                </p>
                <p className='text-sm text-[#FFFFFF4D] font-poppins mb-5 text-center'>
                    Subscribe now for only 2 SAR daily (Vat Inclusive)
                </p>
            </div> */}

            {/* 🟩 Subscription Card Section */}
            <div
                className={`flex justify-center p-6 ${
                    isArabic ? "text-right" : "text-left"
                }`}
            >
                <div className='w-full max-w-md bg-white rounded-2xl shadow p-6'>
                    {/* Language Switcher */}
                    <div
                        className={`flex items-center justify-end gap-2 mb-6 ${
                            isArabic ? "flex-row-reverse" : ""
                        }`}
                    >
                        <span
                            className='text-sm text-gray-600 block'
                            style={{
                                textAlign: isArabic ? "right" : "left",
                                minWidth: "80px",
                            }}
                        >
                            {isArabic ? ":اللغة" : "Language:"}
                        </span>
                        <button
                            onClick={() =>
                                setLocale(locale === "en" ? "ar" : "en")
                            }
                            className='flex items-center gap-1 px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-100 transition'
                            aria-label='Change language'
                        >
                            <Image
                                src='/assets/icons/globe.svg' // Ensure this icon exists
                                alt='Language Icon'
                                width={16}
                                height={16}
                            />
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
            </div>
        </main>
    );
}
