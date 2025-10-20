"use client";

import { PAYMENT } from "@/config/constants/apiConstants";
import apihelper from "@/utils/apiHelper";
import { setUser } from "@/GlobalRedux/features/auth/authSlice";
import { useDispatch } from "react-redux";
import { useRouter } from "next/navigation";
import { GoCheck } from "react-icons/go";
import Image from "next/image";
import { useState, useTransition } from "react";
import { handleRedirectAfterLogin, getUserData } from "@/utils/helper";
import { useLocale, useTranslations } from "next-intl";

const SubscriptionPackageCard = ({ packageItem, error }) => {
  const currentLocale = useLocale();
  const t = useTranslations("SubscriptionPackage");

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();
  const router = useRouter();
  const dispatch = useDispatch();

  // Handle payment submission
  const submitPayment = async (packageId) => {
    setIsSubmitting(true);
    setMessage("");

    const storedUserData = getUserData();

    if (!storedUserData?.msisdn) {
      setMessage(t("signInMessage"));
      setTimeout(() => {
        startTransition(() => {
          router.push("/lp/42006");
        });
      }, 1000);
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await apihelper.post(PAYMENT, {
        planId: packageId,
        paymentChannelId: storedUserData.default_payment_channel,
        msisdn: storedUserData.msisdn,
      });

      if (response.success && response.statusCode === 200) {
        if (response.data.redirectUrl) {
          startTransition(() => {
            router.push(response.data.redirectUrl);
          });
        } else if (response.data.accessToken) {
          dispatch(
            setUser({
              accessToken: response.data.accessToken,
              refreshToken: response.data.refreshToken,
              expiresIn: response.data.expiresIn,
            })
          );
          // Handle redirect after login
          setMessage(t("redirectMessage"));
          setTimeout(() => {
            startTransition(() => {
              handleRedirectAfterLogin(router, "/my-account");
            });
          }, 1000);
        } else {
          setMessage(t("redirectUrlError"));
        }
      } else {
        setMessage(t("paymentError"));
      }
    } catch (error) {
      setMessage(t("generalError"));
    } finally {
      setIsSubmitting(false);
    }
  };

  const packageName =
    packageItem?.id === 1
      ? currentLocale === "ar"
        ? "أسبوعيًا"
        : "weekly"
      : currentLocale === "ar"
      ? "يوميًا"
      : "daily";
  const packageAmount = packageItem?.id === 1 ? currentLocale === "ar"
        ? "٢"
        : "2"
      : currentLocale === "ar"
      ? "١٠"
      : "10";
  return (
    <div className="my-8">
      {/* Display error message if any */}
      {error && <p className="text-red-500 text-center my-2">{error}</p>}

      {/* Display success or error message */}
      {message && (
        <p
          className={`text-center my-2 ${
            message.includes("error") || message.includes("not found")
              ? "text-red-500"
              : "text-green-500"
          }`}
        >
          {message}
        </p>
      )}

      <div className="bg-gradient-to-r from-[#FFC003] from-10% to-[#FFC003] to-100% p-4 rounded-2xl">
        <div className="flex justify-between items-center">
          <div>
            <p className="bg-white px-4 inline rounded-[6px] py-1 text-xs">
              {packageName}
            </p>
            <h3 className="font-passionOne text-white text-[28px] leading-[30px] mt-[10px] notranslate">
              {t("getSubscription")}
            </h3>
            <p className="flex items-center text-xs gap-3">
              <GoCheck />
              <span className="notranslate">{t("unlimitedGameplay")}</span>
            </p>
          </div>
          <div className="flex flex-col items-center gap-2">
            <Image
              width={40}
              height={30}
              src="/assets/images/icons/crown_icon.svg"
              alt=""
            />
            <p className="font-passionOne text-white font-bold text-[30px] leading-[33px]">
              <span className="notranslate">{t("priceSign")}</span>
              {packageAmount}
            </p>
          </div>
        </div>
        <button
          onClick={() => submitPayment(packageItem.id)}
          disabled={isSubmitting || isPending}
          className={`w-full font-passionOne text-[18px] leading-[20px] py-[10px] rounded-xl mt-[10px] drop-shadow-md notranslate ${
            isSubmitting ? "bg-[#ffc830]" : "bg-[#F9DB89]"
          }`}
        >
          {isSubmitting ? t("processing") : t("clickHere")}
        </button>
      </div>
    </div>
  );
};

export default SubscriptionPackageCard;
