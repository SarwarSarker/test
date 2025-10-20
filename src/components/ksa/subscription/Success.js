"use client";

import { useSubscriptionStore } from "@/contexts/useSubscription";

export const Success = () => {
    const reset = useSubscriptionStore((state) => state.reset);
    const msisdn = useSubscriptionStore((state) => state.msisdn);

    return (
        <div className='space-y-4 text-center'>
            <div className='mx-auto w-20 h-20 rounded-full bg-emerald-100 flex items-center justify-center'>
                <svg
                    xmlns='http://www.w3.org/2000/svg'
                    className='h-10 w-10 text-emerald-600'
                    fill='none'
                    viewBox='0 0 24 24'
                    stroke='currentColor'
                >
                    <path
                        strokeLinecap='round'
                        strokeLinejoin='round'
                        strokeWidth={2}
                        d='M5 13l4 4L19 7'
                    />
                </svg>
            </div>
            <h3 className='text-lg font-semibold'>Subscription Active</h3>
            <p className='text-sm text-slate-600'>
                Thank you. {msisdn} is now subscribed. You will receive a
                Welcome SMS shortly.
            </p>

            <div className='flex gap-3'>
                <button
                    onClick={() => alert("Open Service...")}
                    className='flex-1 py-2 rounded-lg bg-indigo-600 text-white'
                >
                    Access Service
                </button>
                <button onClick={reset} className='px-4 py-2 rounded-lg border'>
                    Start Over
                </button>
            </div>
        </div>
    );
};
