"use client";

import { useSubscriptionStore } from "@/contexts/useSubscription.v2";
import { PlanDropdown } from "./PlanDropDown";

// Simple country code options (you can expand this list)
const countryCodes = [
    { code: "+966", label: "🇸🇦 KSA" },
    // { code: "+971", label: "🇦🇪 UAE" },
    // { code: "+880", label: "🇧🇩 BD" },
];

export const MSISDNForm = ({ t, isArabic }) => {
    const {
        msisdn,
        setMsisdn,
        confirmSubscription,
        loading,
        error,
        selectedPlan,
        setSelectedPlan,
        plans,
    } = useSubscriptionStore((s) => s);

    const availablePlans = plans || [];

    return (
        <form
            onSubmit={async (e) => {
                e.preventDefault();
                await confirmSubscription();
            }}
            className={`space-y-5 ${isArabic ? "text-right" : "text-left"}`}
        >
            {/* Plan selection dropdown */}
            <PlanDropdown
                plans={availablePlans}
                selectedPlan={selectedPlan}
                setSelectedPlan={setSelectedPlan}
                isArabic={isArabic}
            />

            {/* MSISDN input */}
            <div>
                <label className='block text-sm font-medium mb-2'>
                    {t.msisdnLabel}
                </label>

                <div className='flex rounded-lg shadow-sm overflow-hidden border'>
                    {/* Country Code Dropdown */}
                    <select
                        className={`bg-gray-50 px-3 py-2 text-sm focus:outline-none border-r ${
                            isArabic ? "border-l" : "border-r"
                        }`}
                        defaultValue='+966'
                    >
                        {countryCodes.map((c) => (
                            <option key={c.code} value={c.code}>
                                {c.label} {c.code}
                            </option>
                        ))}
                    </select>

                    {/* Phone number input */}
                    <input
                        type='tel'
                        className={`flex-1 px-4 py-2 focus:outline-none ${
                            isArabic ? "text-right" : "text-left"
                        }`}
                        dir={isArabic ? "rtl" : "ltr"}
                        inputMode='numeric'
                        pattern='[0-9]*'
                        value={msisdn}
                        onChange={(e) => {
                            // Allow only digits
                            const cleaned = e.target.value.replace(/\D/g, "");
                            setMsisdn(cleaned);
                        }}
                        placeholder={isArabic ? "5XXXXXXXX" : "5XXXXXXXX"}
                        maxLength={12}
                        onPaste={(e) => {
                            // Prevent pasting non-digit chars
                            const paste = e.clipboardData.getData("text");
                            if (!/^\d*$/.test(paste)) {
                                e.preventDefault();
                            }
                        }}
                    />
                </div>
            </div>

            {error && <div className='text-sm text-red-500'>{error}</div>}

            <button
                type='submit'
                disabled={loading}
                className='w-full py-3 rounded-lg bg-indigo-600 text-white font-medium hover:bg-indigo-700 transition disabled:opacity-60'
            >
                {loading ? "…" : t.sendPin}
            </button>

            {/* Subscription Disclaimer */}
            <p
                className='text-xs text-gray-400 mt-4 whitespace-pre-wrap'
                dir={isArabic ? "rtl" : "ltr"}
                style={{ textAlign: isArabic ? "right" : "left" }}
            >
                {t.disclaimer
                    .replace("{{serviceName}}", "QuizMuiz")
                    .replace(
                        "{{price}}",
                        selectedPlan?.subscriptionPlanId === 2650 ? 10 : 2
                    )
                    .replace(
                        "{{frequency}}",
                        selectedPlan?.subscriptionPlanId === 2650
                            ? `${isArabic ? "أسبوعيًا" : "weekly"}`
                            : `${isArabic ? "يوميًا" : "daily"}`
                    )
                    .replace("{{operator}}", "Lebara KSA")
                    .replace("{{keyword}}", "UNSUB KW")
                    .replace("{{shortCode}}", "310301")
                    .replace("{{unsubscribeUrl}}", "https://ksa.quizmuiz.com")
                    .replace("{{supportEmail}}", "supports@momagicbd.com")}
            </p>
        </form>
    );
};
