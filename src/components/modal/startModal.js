"use client"; // Ensure this is a Client Component

import {
  getAccessToken,
  getUserData,
  isUserSubscriptionValid,
} from "@/utils/helper";
import { setCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "next/navigation";
import { useState, useTransition } from "react";

const StartModal = ({ onClose, categoryId, subcategoryId }) => {
  const t = useTranslations("StartModal");

  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const pathname = usePathname();

  const userData = getUserData();

  const handleStartQuiz = async () => {
    try {
      setIsLoading(true);
      setErrorMessage("");

      // Parse user data
      const user =
        typeof userData === "string" ? JSON.parse(userData) : userData;
      const token = getAccessToken();
      const currentPath = pathname;

      // Determine the error case (if any)
      let errorCase = null;

      if (!token) {
        errorCase = "NO_TOKEN";
      } else if (!user?.subscription?.validTill) {
        errorCase = "NO_SUBSCRIPTION";
      } else {
        if (!isUserSubscriptionValid()) {
          errorCase = "EXPIRED_SUBSCRIPTION";
        }
      }

      // Handle cases
      switch (errorCase) {
        case "NO_TOKEN":
          setErrorMessage(t("noToken"));
          console.log("🚀 ~ handleStartQuiz ~ currentPath: No token found");
          setCookie("redirectAfterLogin", currentPath, { path: "/" });
          setTimeout(
            () => startTransition(() => router.push("/lp/42006")),
            1000
          );
          return;

        case "NO_SUBSCRIPTION":
          setErrorMessage(t("noSubscription"));
          console.log(
            "🚀 ~ handleStartQuiz ~ currentPath: No subscription found"
          );
          setCookie("redirectAfterLogin", currentPath, { path: "/" });
          setTimeout(
            () => startTransition(() => router.push("/subscription-package")),
            1000
          );
          return;

        case "EXPIRED_SUBSCRIPTION":
          setErrorMessage(t('expiredSubscription'));
          console.log(
            "🚀 ~ handleStartQuiz ~ currentPath: Subscription expired"
          );
          setCookie("redirectAfterLogin", currentPath, { path: "/" });
          setTimeout(
            () => startTransition(() => router.push("/subscription-package")),
            1000
          );
          return;

        default:
          setCookie("categoryId", categoryId, { path: "/" });
          setCookie("subcategoryId", subcategoryId, { path: "/" });
          setTimeout(() => startTransition(() => router.push("/quiz")), 1000);
          return;
      }
    } catch (error) {
      console.error("Error starting quiz:", error);
      setErrorMessage(t('unexpectedError'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-[#1B0140] bg-opacity-90 z-50 flex justify-center items-center">
      <div className="bg-gradient-to-b from-[#4703A6] to-[#1B0140] py-16 px-4 border-2 border-white rounded-3xl shadow-custom1 w-[320px] mx-auto">
        {/* Display error message at the top */}
        {errorMessage && (
          <p className="text-red-500 text-center mb-6">{errorMessage}</p>
        )}

        {/* Start popup */}
        {isLoading ? (
          <div className="flex justify-center items-center flex-col">
            <div className="animate-spin border-t-4  border-white border-solid w-6 h-6 rounded-full"></div>
            <p className="text-center mt-4 font-passionOne text-white text-2xl notranslate">
              {t('loading')}
            </p>
          </div>
        ) : (
          <div>
            <p className="font-passionOne text-center text-[32px]/9 font-bold text-white mb-6 notranslate">
              {t('areYouReady')}
            </p>

            <div className="flex justify-center items-center gap-2">
              {/* "Let's start" button */}
              <button
                onClick={handleStartQuiz}
                className="text-white text-[22px]/6 bg-[#5D6CFD] border-2 border-[#949EFF] uppercase notranslate font-passionOne py-2 px-6 block rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {t('letsStart')}
              </button>

              {/* "Close" button */}
              <button
                onClick={handleClose}
                className="text-white text-[22px]/6 bg-[#fd5d5d] border-2 border-[#ff9494] uppercase notranslate font-passionOne py-2 px-6 block rounded-xl"
              >
                {t('close')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default StartModal;
