"use client";

import {
    CREATE_TPAY_SUBSCRIPTION,
    GET_TPAY_JS_OPERATORS,
    GET_TPAY_JS_PLANS,
    GET_TPAY_JS_SOURCE,
    SUBSCRIPTION_CONTRACTS_RESEND_PIN,
    SUBSCRIPTION_CONTRACTS_VERIFICATION,
} from "@/config/constants/apiConstants";
import apiHelperWithoutToken from "@/utils/apiHelperWithoutToken";
import { getCookie, setCookie } from "cookies-next";
import { create } from "zustand";

export const useSubscriptionStore = create((set, get) => ({
    // State
    step: "msisdn",
    msisdn: "",
    pin: "",
    loading: false,
    error: null,

    plans: [],
    operators: {},
    selectedPlan: null,
    selectedOperator: "LebaraKSA",
    contract: null,
    timer: 60,
    isResend: false,
    tpayReady: false,
    log: [],

    // Setters
    setMsisdn: (v) => set({ msisdn: v }),
    setPin: (v) => set({ pin: v }),
    setSelectedPlan: (plan) => set({ selectedPlan: plan }),
    setSelectedOperator: (op) => set({ selectedOperator: op }),
    goToStep: (s) => set({ step: s, error: null }),
    setLoading: (val) => set({ loading: val }),
    setContract: (contract) => set({ contract }),
    setTimer: (val) => set({ timer: val }),
    setIsResend: (val) => set({ isResend: val }),
    setTpayReady: (val) => set({ tpayReady: val }),
    addLog: (msg, data) =>
        set((state) => ({
            log: [
                ...state.log,
                `${msg}${data ? ": " + JSON.stringify(data) : ""}`,
            ],
        })),

    reset: () =>
        set({
            step: "msisdn",
            msisdn: "",
            pin: "",
            error: null,
            contract: null,
            timer: 60,
            isResend: false,
            loading: false,
            log: [],
        }),

    // Load TPAY JS script & initialize HeaderEnrichment
    loadTpayJs: async () => {
        set({ loading: true, error: null });

        try {
            const { data } = await apiHelperWithoutToken.get(
                GET_TPAY_JS_SOURCE
            );
            const src = data?.url;
            if (!src) throw new Error("TPAY JS URL not found");

            // Check if script is already added
            if (!document.querySelector(`script[src="${src}"]`)) {
                await new Promise((resolve, reject) => {
                    const script = document.createElement("script");
                    script.src = src;
                    script.async = true;
                    script.onload = resolve;
                    script.onerror = () =>
                        reject(new Error("Failed to load TPAY JS"));
                    document.head.appendChild(script);
                });
            }

            get().addLog("✅ TPAY JS Loaded");

            const TPay = window.TPay;
            if (!TPay) {
                get().addLog("❌ TPay not found on window after script load");
                set({ loading: false, tpayReady: false });
                return;
            }

            // Check if header enrichment is already enriched
            const enriched = TPay.HeaderEnrichment.enriched();
            get().addLog("Enriched?", enriched);

            if (enriched) {
                get().addLog("MSISDN:", TPay.HeaderEnrichment.msisdn());
                get().addLog("Operator:", TPay.HeaderEnrichment.operatorCode());
                const msisdn = TPay.HeaderEnrichment.msisdn();
                const operator = TPay.HeaderEnrichment.operatorCode();
                if (msisdn) {
                    set({ msisdn });
                    get().goToStep("pin");
                }
            } else if (typeof TPay.HeaderEnrichment.init === "function") {
                TPay.HeaderEnrichment.init({ operatorCode: "42006" });
                get().addLog("✅ TPay HeaderEnrichment initialized");
            }

            set({ tpayReady: true, loading: false });
        } catch (err) {
            get().addLog("❌ Failed to load TPAY JS", err);
            set({
                loading: false,
                tpayReady: false,
                error: err.message || "TPAY JS load error",
            });
        }
    },

    // Load available subscription plans
    loadPlans: async () => {
        try {
            const { data } = await apiHelperWithoutToken.get(GET_TPAY_JS_PLANS);
            set({ plans: data || [], selectedPlan: data?.[0] || null });
        } catch (err) {
            get().addLog("❌ Failed to load plans", err);
            set({ error: "Failed to load subscription plans" });
        }
    },

    // Load operators list
    loadOperators: async () => {
        try {
            const { data } = await apiHelperWithoutToken.get(
                GET_TPAY_JS_OPERATORS
            );
            set({ operators: data || {} });
        } catch (err) {
            get().addLog("❌ Failed to load operators", err);
            set({ error: "Failed to load operators" });
        }
    },

    // Confirm subscription with TPAY
    confirmSubscription: async () => {
        const {
            msisdn,
            selectedPlan,
            selectedOperator,
            operators,
            addLog,
            setContract,
            setTimer,
            setIsResend,
            setLoading,
            loading,
        } = get();

        if (loading) return;

        const TPay = window.TPay;
        if (!TPay) {
            addLog("❌ TPay not loaded");
            set({ error: "Payment gateway not loaded" });
            return;
        }

        const enriched = TPay.HeaderEnrichment.enriched();

        const subInfo = {
            subscriptionPlanId: selectedPlan?.subscriptionPlanId,
            productCatalog: selectedPlan?.productCatalog,
            productSku: selectedPlan?.productSKU,
            customerAccountNumber: `acc-${Date.now()}`,
            msisdn: enriched ? TPay.HeaderEnrichment.msisdn() : msisdn,
            operatorCode: enriched
                ? TPay.HeaderEnrichment.operatorCode()
                : operators[selectedOperator],
        };

        addLog("Confirm payload", subInfo);

        setLoading(true);

        TPay.HeaderEnrichment.confirm(
            subInfo,
            async (status, refCode, contractDetails) => {
                setLoading(false);

                if (status) {
                    if (refCode) {
                        addLog("✅ Subscribed successfully", contractDetails);
                        setContract(contractDetails);
                        setTimer(0);
                        get().goToStep("success");
                    } else if (contractDetails?.operationStatusCode === "0") {
                        addLog("⌛ Pending verification", contractDetails);

                        try {
                            const { data } = await apiHelperWithoutToken.post(
                                CREATE_TPAY_SUBSCRIPTION,
                                {
                                    msisdn,
                                    planId: selectedPlan?.id,
                                    subscriptionContractId:
                                        contractDetails.subscriptionContractId,
                                }
                            );

                            if (data?.transactionId) {
                                setCookie(
                                    "ksatransactionId",
                                    data.transactionId,
                                    { path: "/" }
                                );
                            }

                            setContract(contractDetails);
                            setTimer(60);
                            setIsResend(false);
                            get().goToStep("pin");
                        } catch (err) {
                            addLog("❌ Failed to create subscription", err);
                            set({
                                error: "Failed to create subscription, please try again.",
                            });
                        }
                    } else {
                        addLog("❌ Subscription error", contractDetails);
                        set({
                            error:
                                contractDetails?.errorMessage ??
                                "Subscription error, please try again.",
                        });
                    }
                } else {
                    addLog("❌ Confirm failed");
                    set({ error: "Confirmation failed, please try again." });
                }
            }
        );
    },

    // Verify OTP pin code
    verifyOtp: async ({ onSuccess, onFailure }) => {
        const {
            pin,
            contract,
            selectedOperator,
            addLog,
            setLoading,
            operators,
            goToStep,
        } = get();

        if (!contract) {
            alert("No contract to verify");
            return;
        }

        setLoading(true);

        try {
            const transactionId = getCookie("ksatransactionId");
            if (!transactionId) {
                addLog("❌ No transactionId found");
                setLoading(false);
                return;
            }

            const res = await apiHelperWithoutToken.post(
                `${SUBSCRIPTION_CONTRACTS_VERIFICATION}/${contract.subscriptionContractId}/verification`,
                {
                    transactionId,
                    subscriptionContractId: contract.subscriptionContractId,
                    pinCode: pin,
                    operatorCode: operators[selectedOperator],
                    tpayTransactionId: contract.transactionId,
                }
            );

            if (res?.data?.token) {
                // goToStep("success");
                onSuccess?.(res?.data?.token);
            } else {
                // goToStep("error");
                onFailure?.();
            }
        } catch (err) {
            addLog("❌ Verify OTP failed", err);
            set({ error: "Verification failed, please try again." });
        } finally {
            setLoading(false);
        }
    },

    // Resend PIN code
    resendPin: async () => {
        const { contract, addLog, setTimer, setIsResend, setLoading } = get();

        if (!contract) {
            alert("No contract to resend for");
            return;
        }

        setLoading(true);

        try {
            const { data } = await apiHelperWithoutToken.post(
                `${SUBSCRIPTION_CONTRACTS_RESEND_PIN}/${contract.subscriptionContractId}/resend-pin`,
                { subscriptionContractId: contract.subscriptionContractId }
            );

            addLog("Resend response", data);
            setTimer(60);
            setIsResend(false);
        } catch (err) {
            addLog("❌ Resend PIN failed", err);
            set({ error: "Failed to resend PIN, please try again." });
        } finally {
            setLoading(false);
        }
    },
}));
