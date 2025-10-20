"use client";

import { useSubscriptionStore } from "@/contexts/useSubscription.v2";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

export const PINForm = () => {
    const pin = useSubscriptionStore((state) => state.pin);
    const setPin = useSubscriptionStore((state) => state.setPin);
    const submitPin = useSubscriptionStore((state) => state.verifyOtp);
    const loading = useSubscriptionStore((state) => state.loading);
    const error = useSubscriptionStore((state) => state.error);
    const msisdn = useSubscriptionStore((state) => state.msisdn);
    const goToStep = useSubscriptionStore((state) => state.goToStep);
    const resendPin = useSubscriptionStore((state) => state.resendPin);

    const inputRefs = useRef([]);

    const [timer, setTimer] = useState(60);
    const [canResend, setCanResend] = useState(false);

    const router = useRouter();

    useEffect(() => {
        if (timer > 0) {
            const interval = setInterval(() => {
                setTimer((prev) => prev - 1);
            }, 1000);
            return () => clearInterval(interval);
        } else {
            setCanResend(true);
        }
    }, [timer]);

    const handleResend = async () => {
        if (!canResend) return;

        await resendPin();
        setTimer(60);
        setCanResend(false);
    };

    useEffect(() => {
        inputRefs.current[0]?.focus();
    }, []);

    const handleChange = (e, index) => {
        const val = e.target.value.replace(/\D/g, "");
        if (!val) return;

        const newPin = pin.split("");
        newPin[index] = val[0]; // allow only one digit per input
        setPin(newPin.join(""));

        if (index < 5 && val) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === "Backspace") {
            e.preventDefault();
            const newPin = pin.split("");

            if (newPin[index]) {
                newPin[index] = "";
                setPin(newPin.join(""));
            } else if (index > 0) {
                inputRefs.current[index - 1]?.focus();
            }
        } else if (e.key === "ArrowLeft" && index > 0) {
            inputRefs.current[index - 1]?.focus();
        } else if (e.key === "ArrowRight" && index < 5) {
            inputRefs.current[index + 1]?.focus();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (pin.length === 6 && /^\d{6}$/.test(pin)) {
            submitPin({
                onSuccess: (token) =>
                    router.push(`/payment/success?token=${token}`),
                onFailure: () => router.push("/payment/error"),
            });
        }
    };

    return (
        <form onSubmit={handleSubmit} className='space-y-6'>
            <div className='text-sm text-slate-600'>
                We sent a PIN to <strong>{msisdn}</strong>
            </div>

            <label className='block text-sm font-medium'>Enter PIN</label>

            {/* PIN input boxes */}
            <div className='flex justify-between gap-2'>
                {Array.from({ length: 6 }).map((_, i) => (
                    <input
                        key={i}
                        type='text'
                        inputMode='numeric'
                        maxLength={1}
                        ref={(el) => (inputRefs.current[i] = el)}
                        className='w-12 h-14 text-center text-xl border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 transition'
                        value={pin[i] || ""}
                        onChange={(e) => handleChange(e, i)}
                        onKeyDown={(e) => handleKeyDown(e, i)}
                        aria-label={`Digit ${i + 1}`}
                    />
                ))}
            </div>

            {error && <div className='text-sm text-red-500'>{error}</div>}

            <div className='flex gap-3'>
                <button
                    type='submit'
                    disabled={loading || pin.length < 6}
                    className='flex-1 py-2 rounded-lg bg-emerald-600 text-white font-medium disabled:opacity-60'
                >
                    {loading ? "Verifying..." : "Verify & Subscribe"}
                </button>

                <button
                    type='button'
                    onClick={() => goToStep("msisdn")}
                    className='px-3 py-2 rounded-lg border'
                >
                    Change number
                </button>
            </div>

            <div className='flex justify-between text-xs text-slate-400'>
                <button
                    type='button'
                    onClick={handleResend}
                    disabled={!canResend}
                    className={`hover:underline ${
                        canResend
                            ? "text-blue-600"
                            : "text-gray-400 cursor-not-allowed"
                    }`}
                >
                    Resend PIN
                </button>
                <div>Expires in {`00:${String(timer).padStart(2, "0")}`}</div>
            </div>
        </form>
    );
};
