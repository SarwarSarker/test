"use client";

import {
  CREATE_TPAY_SUBSCRIPTION,
  GET_TPAY_JS_OPERATORS,
  GET_TPAY_JS_PLANS,
  GET_TPAY_JS_SOURCE,
  SUBSCRIPTION_CONTRACTS_VERIFICATION,
} from "@/config/constants/apiConstants";
import apiHelperWithoutToken from "@/utils/apiHelperWithoutToken";
import { getCookie, setCookie } from "cookies-next";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { RxCross2 } from "react-icons/rx";
import LanguageSwitcher from "../LanguageSwitcher";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
} from "@headlessui/react";
import { FaCheck, FaChevronDown } from "react-icons/fa6";

export default function SubscribePage() {
  const t = useTranslations("KsaSubscribePage");
  const currentLocale = useLocale();
  console.log("🚀 ~ SubscribePage ~ currentLocale:", currentLocale);

  const router = useRouter();
  const [tpayReady, setTpayReady] = useState(false);

  const [step, setStep] = useState(1);

  const [msisdn, setMsisdn] = useState("");
  const [operatorCode, setOperatorCode] = useState("42006");
  const [customerAccountNumber, setCustomerAccountNumber] = useState("");
  const [pin, setPin] = useState("");
  const [contract, setContract] = useState(null);
  const [log, setLog] = useState([]);
  const [plans, setPlans] = useState([]);
  const [operatorCodes, setOperatorCodes] = useState(null);
  const [selectedOperator, setSelectedOperator] = useState("LebaraKSA");
  const [selectedPlan, setSelectedPlan] = useState(null);

  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(60);
  const [isResend, setIsResend] = useState(false);
  const [apiError, setApiError] = useState("");

  const logMsg = (msg, data) => {
    setLog((prev) => [...prev, `${msg} ${data ? JSON.stringify(data) : ""}`]);
  };

  async function loadTpayJs() {
    const { data } = await apiHelperWithoutToken.get(
      `${GET_TPAY_JS_SOURCE}?language=${currentLocale}`
    );
    const { url: src } = data;

    await new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject("Failed to load TPAY JS");
      document.head.appendChild(s);
    });

    logMsg("✅ TPAY JS Loaded");

    const TPay = window.TPay;
    if (!TPay) {
      logMsg("❌ TPay not found after load");
      return;
    }

    const enriched = TPay.HeaderEnrichment.enriched();
    logMsg("Enriched?", enriched);
    if (enriched) {
      logMsg("MSISDN:", TPay.HeaderEnrichment.msisdn());
      logMsg("Operator:", TPay.HeaderEnrichment.operatorCode());
    } else {
      if (
        TPay.HeaderEnrichment &&
        typeof TPay.HeaderEnrichment.init === "function"
      ) {
        TPay.HeaderEnrichment.init({ operatorCode: "42006" });
        logMsg("✅ TPay HeaderEnrichment initialized");
      }
    }

    if (
      TPay.HeaderEnrichment &&
      typeof TPay.HeaderEnrichment.hasSubscription === "function"
    ) {
      TPay.HeaderEnrichment.hasSubscription((status, subInfo) => {
        logMsg("Has Subscription?", status, subInfo);
      });
    }

    setTpayReady(true);
  }

  async function loadPlans() {
    const { data } = await apiHelperWithoutToken.get(GET_TPAY_JS_PLANS);
    setPlans(data || []);
    if (Array.isArray(data) && data.length > 0) {
      setSelectedPlan(data[0]);
    }
  }

  async function loadOperators() {
    const { data } = await apiHelperWithoutToken.get(GET_TPAY_JS_OPERATORS);
    setOperatorCodes(data || {});
  }

  useEffect(() => {
    loadPlans();
    loadOperators();
    loadTpayJs().catch((err) => {
      console.error("Failed to load TPAY JS", err);
      logMsg("❌ Failed to load TPAY JS", err);
    });
  }, []);

  useEffect(() => {
    let interval;
    if (contract && timer > 0) {
      interval = setInterval(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsResend(true);
    }
    return () => clearInterval(interval);
  }, [contract, timer]);

  const handleContinue = () => {
    setStep(2);
  };

  async function confirmSubscription() {
    setApiError("");

    const TPay = window.TPay;
    if (!TPay) {
      logMsg("❌ TPay not loaded");
      setApiError(t("tpayNotInitialized"));
      return;
    }

    const enriched = TPay.HeaderEnrichment.enriched();

    const subInfo = {
      subscriptionPlanId: selectedPlan?.subscriptionPlanId,
      productCatalog: selectedPlan?.productCatalog,
      productSku: selectedPlan?.productSKU,
      customerAccountNumber: (customerAccountNumber || "acc-") + Date.now(),
      msisdn: enriched ? TPay.HeaderEnrichment.msisdn() : msisdn,
      operatorCode: enriched
        ? TPay.HeaderEnrichment.operatorCode()
        : operatorCodes[selectedOperator],
    };

    logMsg("Confirm payload", subInfo);

    TPay.HeaderEnrichment.confirm(
      subInfo,
      async (status, refCode, contractDetails) => {
        if (status) {
          if (refCode) {
            logMsg("✅ Subscribed successfully", contractDetails);
          } else if (contractDetails?.operationStatusCode === "0") {
            try {
              const { data } = await apiHelperWithoutToken.post(
                CREATE_TPAY_SUBSCRIPTION,
                {
                  msisdn,
                  planId: selectedPlan?.id,
                  subscriptionContractId:
                    contractDetails.subscriptionContractId,
                  language: currentLocale,
                }
              );

              if (data?.transactionId) {
                setCookie("ksatransactionId", data.transactionId, {
                  path: "/",
                });
              }

              setContract(contractDetails);
              setTimer(60);
              setIsResend(false);
              setStep(3);
            } catch (error) {
              console.error("API Error on CREATE_TPAY_SUBSCRIPTION:", error);
              setApiError(
                error?.response?.data?.message || t("somethingWentWrong")
              );
            }
          } else {
            console.log(
              "🚀 ~ confirmSubscription ~ contractDetails?.errorMessage:",
              contractDetails?.errorMessage
            );
            setApiError(t("subscriptionMsg"));
            logMsg("❌ Error", contractDetails);
          }
        } else {
          setApiError(t("subscriptionFailed"));
          logMsg("❌ Confirm failed");
        }
      }
    );
  }

  async function verifyOtp() {
    setApiError("");

    if (!contract) return alert(t("noContractVerify"));

    try {
      const transactionId = getCookie("ksatransactionId");
      if (!transactionId) {
        setApiError(t("transctionMsg"));
        return;
      }

      const res = await apiHelperWithoutToken.post(
        `${SUBSCRIPTION_CONTRACTS_VERIFICATION}/${contract.subscriptionContractId}/verification`,
        {
          transactionId,
          subscriptionContractId: contract.subscriptionContractId,
          pinCode: pin,
          operatorCode: operatorCode,
          tpayTransactionId: contract.transactionId,
        }
      );

      if (res?.data?.token) {
        router.push(`/payment/success?token=${res.data.token}`);
      } else {
        router.push(`/payment/error`);
      }
    } catch (err) {
      console.error("❌ Verify OTP failed:", err);

      setApiError(t("verifyMsg"));
    }
  }

  async function resendPin() {
    if (!contract) return alert(t("noContractResend"));

    try {
      const { data } = await apiHelperWithoutToken.post(
        `${SUBSCRIPTION_CONTRACTS_RESEND_PIN}/${contract.subscriptionContractId}/resend-pin`,
        {
          subscriptionContractId: contract.subscriptionContractId,
        }
      );

      logMsg("Resend response", data);
      setTimer(60);
      setIsResend(false);
    } catch (err) {
      console.error("❌ Resend PIN failed:", err);
      logMsg("❌ Resend PIN failed", err);
    }
  }

  if (!tpayReady) {
    return (
      <div style={{ padding: 20, textAlign: "center" }}>
        <h2 className="text-white notranslate">{t("loadingGateway")}</h2>
      </div>
    );
  }

  const closeModal = () => {
    setIsOpen(false);

    setMsisdn("");
    setOperatorCode("42006");
    setCustomerAccountNumber("");
    setPin("");
    setContract(null);
    setTimer(60);
    setIsResend(false);
    setApiError("");
  };

  return (
    <>
      {/* Banner */}
      <div className="bg-[url('/assets/images/banner_spa.png')] h-[290px] bg-cover bg-no-repeat relative">
        <Image
          src="/assets/images/logo_spa.png"
          width={175}
          height={100}
          alt="logo_spa"
          className="absolute bottom-6 z-20 left-1/2 transform -translate-x-1/2 h-[100px]"
        />
        <div
          className={`absolute top-5 z-30 ${
            currentLocale === "ar" ? "left-5" : "right-5"
          }`}
        >
          <LanguageSwitcher />
        </div>
      </div>

      {/* Page Content */}
      {/* Step 1: Choose Package */}
      {step === 1 && (
        <div className="flex flex-col gap-2 mb-4 px-4 pt-5 pb-2">
          <div>
            <label className="text-white text-base font-semibold notranslate">
              {t("choosePackage")}
            </label>
            <div className="py-3">
              <Listbox value={selectedPlan} onChange={setSelectedPlan}>
                <div className="relative mt-1">
                  <ListboxButton
                    className={`relative w-full cursor-pointer rounded-xl bg-[#252655] py-3 pl-4 pr-10 ${
                      currentLocale === "ar" ? "text-right" : "text-left"
                    }   border-2 border-[#5D6CFD] text-white text-sm`}
                  >
                    <span className="block truncate notranslate">
                      {selectedPlan
                        ? selectedPlan.id === 1
                          ? t("daily")
                          : selectedPlan.id === 2
                          ? t("weekly")
                          : selectedPlan.name || selectedPlan.id
                        : t("selectPackage")}
                    </span>
                    <span
                      className={`pointer-events-none absolute inset-y-0 flex items-center pr-3 ${
                        currentLocale === "ar" ? "left-0 pl-3" : "right-0 pr-3"
                      }`}
                    >
                      <FaChevronDown
                        className="h-4 w-4 text-white"
                        aria-hidden="true"
                      />
                    </span>
                  </ListboxButton>

                  <ListboxOptions className="absolute mt-1 max-h-60 w-full overflow-auto rounded-xl bg-[#252655] py-1 text-base shadow-lg ring-1 ring-black/5 focus:outline-none sm:text-sm z-10">
                    {plans.map((plan) => (
                      <ListboxOption
                        key={plan.id}
                        value={plan}
                        className={({ active }) =>
                          `relative cursor-pointer select-none py-2 pl-10 pr-4 ${
                            active ? "bg-[#5D6CFD] text-white" : "text-white"
                          }`
                        }
                      >
                        {({ selected }) => (
                          <>
                            <span
                              className={`block truncate notranslate ${
                                selected ? "font-medium" : "font-normal"
                              }`}
                            >
                              {plan.id === 1
                                ? t("daily")
                                : plan.id === 2
                                ? t("weekly")
                                : plan.name || plan.id}
                            </span>
                            {selected ? (
                              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-white">
                                <FaCheck
                                  className="h-4 w-4"
                                  aria-hidden="true"
                                />
                              </span>
                            ) : null}
                          </>
                        )}
                      </ListboxOption>
                    ))}
                  </ListboxOptions>
                </div>
              </Listbox>
            </div>
          </div>

          <button
            onClick={handleContinue}
            className="notranslate w-full rounded-xl font-passionOne border-2 px-6 py-3 text-xl font-medium uppercase transition-colors duration-200 bg-[#5D6CFD] border-[#949EFF] text-white hover:bg-[#4A5BEF] cursor-pointer"
          >
            {loading ? t("loading") : t("continue")}
          </button>
        </div>
      )}

      {/* Step 2: MSISDN + Subscribe */}
      {step === 2 && (
        <div className="flex flex-col gap-4 mb-4 px-4 pt-5 pb-2">
          <h2 className="text-white text-base font-semibold notranslate">
            {t("enterPhone")}
          </h2>
          <input
            value={msisdn}
            onChange={(e) => setMsisdn(e.target.value)}
            placeholder={t("msisdn")}
            className="w-full py-3 px-4 border border-gray-300 rounded-lg mt-2 notranslate"
            dir="ltr"
            inputMode="numeric"
          />

          <button
            onClick={confirmSubscription}
            className="notranslate mt-2 w-full bg-[#5D6CFD] text-white border-2 border-[#949EFF] font-poppins py-3 rounded-lg hover:bg-[#4A5BEF] transition"
          >
            {t("subscribe")}
          </button>

          {apiError && (
            <p className="text-sm text-red-600 mt-2 text-center notranslate">
              {apiError}
            </p>
          )}
        </div>
      )}

      {/* Step 3: OTP Verification */}
      {step === 3 && (
        <div className="flex flex-col gap-4 mb-4 px-4 pt-5 pb-2">
          <h2 className="text-white text-lg font-semibold notranslate">
            {t("verifySubscription")}
          </h2>

          <input
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            className="w-full py-3 px-4 border border-gray-300 rounded-lg mt-2"
            placeholder={t("enterPin")}
            dir="ltr"
            inputMode="numeric"
          />

          {!isResend ? (
            <p className="text-center text-sm text-gray-300 notranslate">
              {t("waitResend", { timer })}
            </p>
          ) : (
            <button
              onClick={resendPin}
              className="underline text-center text-sm w-full notranslate text-white"
            >
              {t("resendPin")}
            </button>
          )}

          <button
            onClick={verifyOtp}
            className="notranslate mt-6 w-full bg-[#5D6CFD] font-poppins border-2 border-[#949EFF] text-white py-3 rounded-lg hover:bg-[#4A5BEF] transition"
          >
            {t("verify")}
          </button>

          {apiError && (
            <p className="text-sm text-red-600 mt-2 text-center notranslate">
              {apiError}
            </p>
          )}
        </div>
      )}

      <div className="pt-5">
        <p className="text-sm text-[#FFFFFF4D] font-poppins text-justify mb-2 notranslate">
          {t.rich("disclaimer", {
            serviceName: "QuizMuiz",
            price: selectedPlan?.id === 1 ? 2 : 10,
            frequency:
              selectedPlan?.subscriptionPlanId === 2650
                ? currentLocale === "ar"
                  ? "أسبوعيًا"
                  : "weekly"
                : currentLocale === "ar"
                ? "يوميًا"
                : "daily",
            operator: "Lebara KSA",
            keyword: "U36",
            shortCode: "310301",
            unsubscribeUrl: "https://ksa.quizmuiz.com",
            unsubscribeUrlText: "https://ksa.quizmuiz.com/subscription-status",
            supportPhone: (
              <span dir="ltr" style={{ display: "inline-block" }}>
                +880-09611116303
              </span>
            ),
            supportEmail: "supports@momagicbd.com",

            link: (chunks) => (
              <a
                href="https://ksa.quizmuiz.com/subscription-status"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#5D6CFD] underline"
              >
                {chunks}
              </a>
            ),
          })}
        </p>
      </div>
    </>
  );
}
