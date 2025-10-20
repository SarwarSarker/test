import { useEffect, useRef, useState } from "react";

export const PlanDropdown = ({
    plans,
    selectedPlan,
    setSelectedPlan,
    isArabic,
}) => {
    const [open, setOpen] = useState(false);
    const ref = useRef();

    // Close dropdown on outside click
    useEffect(() => {
        function handleClickOutside(event) {
            if (ref.current && !ref.current.contains(event.target)) {
                setOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () =>
            document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const labelForPlan = (plan) =>
        plan.subscriptionPlanId === 2650
            ? `${isArabic ? "الخطة الأسبوعية" : "Weekly Plan"} - 10 SAR / ${
                  isArabic ? "أسبوعيًا" : "week"
              }`
            : `${isArabic ? "الخطة اليومية" : "Daily Plan"} - 2 SAR / ${
                  isArabic ? "يوميًا" : "day"
              }`;

    return (
        <div className='relative w-full' ref={ref}>
            <label className='block text-sm font-medium mb-2'>
                {isArabic ? "اختر الخطة" : "Select Plan"}
            </label>
            <button
                type='button'
                aria-haspopup='listbox'
                aria-expanded={open}
                onClick={() => setOpen(!open)}
                className={`w-full rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm text-left flex justify-between items-center ${
                    isArabic ? "text-right" : "text-left"
                }`}
            >
                <span className='truncate'>
                    {selectedPlan
                        ? labelForPlan(selectedPlan)
                        : isArabic
                        ? "اختر الخطة"
                        : "Select Plan"}
                </span>
                <svg
                    className={`ml-2 h-4 w-4 text-gray-400 transition-transform duration-200 ${
                        open ? "rotate-180" : ""
                    } ${isArabic ? "ml-0 mr-2" : ""}`}
                    viewBox='0 0 20 20'
                    fill='currentColor'
                >
                    <path
                        fillRule='evenodd'
                        d='M5.23 7.21a.75.75 0 011.06.02L10 10.939l3.71-3.71a.75.75 0 111.08 1.04l-4.25 4.25a.75.75 0 01-1.08 0l-4.25-4.25a.75.75 0 01.02-1.06z'
                        clipRule='evenodd'
                    />
                </svg>
            </button>

            {open && (
                <ul
                    tabIndex={-1}
                    role='listbox'
                    className={`absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md border border-gray-300 bg-white text-sm shadow-lg ${
                        isArabic ? "text-right" : "text-left"
                    }`}
                >
                    {plans.map((plan) => (
                        <li
                            key={plan.id}
                            role='option'
                            aria-selected={selectedPlan?.id === plan.id}
                            onClick={() => {
                                setSelectedPlan(plan);
                                setOpen(false);
                            }}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") {
                                    setSelectedPlan(plan);
                                    setOpen(false);
                                }
                            }}
                            tabIndex={0}
                            className={`cursor-pointer px-4 py-2 transition-colors ${
                                selectedPlan?.id === plan.id
                                    ? "bg-indigo-100 text-indigo-800 font-medium"
                                    : "hover:bg-indigo-600 hover:text-white"
                            }`}
                        >
                            {labelForPlan(plan)}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
};
