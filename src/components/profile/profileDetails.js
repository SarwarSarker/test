"use client";

import ScoreChart from "@/components/chart/scoreChart";
import Link from "next/link";
import { PAYMENT_CHANNEL, GET_PROFILE } from "@/config/constants/apiConstants";
import { useEffect, useState } from "react";
import useApiFetch from "@/hooks/useApiFetch";
import { MdOutlineKeyboardArrowRight } from "react-icons/md";
import Loader from "@/components/loader/loader";
import { setUserData } from "@/utils/helper";
import { useLocale, useTranslations } from "next-intl";

const ProfileDetails = () => {
  const t = useTranslations("MyAccount");
  const currentLocale = useLocale();;

  const {
    data: userData,
    isLoading: userLoading,
    error: userError,
  } = useApiFetch(GET_PROFILE);

  const {
    data: paymentChannel,
    isLoading: channelLoading,
    error: channelError,
  } = useApiFetch(PAYMENT_CHANNEL);

  const [selectedPaymentChannel, setSelectedPaymentChannel] = useState(null);

  useEffect(() => {
    if (userData && typeof userData === "object" && !Array.isArray(userData)) {
      setUserData(userData);
      if (userData?.default_payment_channel) {
        setSelectedPaymentChannel(userData?.default_payment_channel);
      }
    }
  }, [userData]);

  // Loading and error handling
  if (userLoading || channelLoading) {
    return <Loader />;
  }

  if (userError || channelError) {
    return <p className="pt-5 text-white">{this("error")}</p>;
  }

  const handlePaymentChange = (e) => {
    setSelectedPaymentChannel(e.target.value);
  };

  return (
    <div className="">
      <Link
        href="/my-account/edit"
        className={`notranslate block mb-4 text-[#FFC003] underline text-base font-lato font-bold ${currentLocale === "ar" ? "text-right" : "text-end"}`}
        prefetch={false}
      >
        {t("editProfile")}
      </Link>

      <div className="flex flex-col items-center w-full gap-[12px] mb-9">
        {/* Name */}
        <div className={`w-full ${currentLocale === "ar" ? "text-right" : ""}`}>
          <label className="notranslate font-poppins text-sm font-normal text-white">
            {t("name")}
          </label>
          <div className="mt-[10px] px-[17px] py-[13px] border border-[#0D7BFC33] rounded-2xl bg-[#FFFFFF0F]">
            <p className="text-sm py-[9px] text-white min-h-9">
              {userData?.name || (
                <span className="notranslate text-[#FFFFFF80] font-poppins text-sm font-normal">
                  {t("name")}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Phone Number */}
        <div className={`w-full ${currentLocale === "ar" ? "text-right" : ""}`}>
          <label className="notranslate font-poppins text-sm font-normal text-white">
            {t("phoneNumber")}
          </label>
          <div className="mt-[10px] px-[17px] py-[13px] border border-[#0D7BFC33] rounded-2xl bg-[#FFFFFF0F]">
            <p className="text-sm py-[9px] text-white min-h-9">
              {userData?.msisdn ? (
                `+${userData?.msisdn}`
              ) : (
                <span className="text-[#FFFFFF80] font-poppins text-sm font-normal notranslate">
                  {t("phoneNumber")}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Email */}
        <div className={`w-full ${currentLocale === "ar" ? "text-right" : ""}`}>
          <label className="font-poppins text-sm font-normal text-white notranslate">
            {t("email")}
          </label>
          <div className="mt-[10px] px-[17px] py-[13px] border border-[#0D7BFC33] rounded-2xl bg-[#FFFFFF0F]">
            <p className="text-sm py-[9px] text-white min-h-9">
              {userData?.email || (
                <span className="text-[#FFFFFF80] font-poppins text-sm font-normal notranslate">
                  {t("email")}
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Payment Channel */}
        <div className="w-full px-[17px] py-[13px] flex justify-between items-center border border-[#0D7BFC33] rounded-2xl bg-[#FFFFFF0F]">
          <p className="text-sm py-[9px] text-white min-h-9 notranslate">
            {t("defaultPayment")}
          </p>
          <select
            name="payment"
            value={selectedPaymentChannel || ""}
            onChange={handlePaymentChange}
            className="bg-[#EF5A29] border-0 text-xs text-white outline-none rounded-md p-2"
          >
            {paymentChannel?.map((channel) => (
              <option key={channel.id} value={channel.id}>
                {channel.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Score Chart */}
      {userData?.report && (
        <div className="w-full max-w-2xl mx-auto p-[22px] bg-white rounded-lg shadow-lg mb-4">
          <ScoreChart stats={userData?.report} />
        </div>
      )}

      {/* Subscription Status */}
      <Link
        href="/subscription-status"
        className="w-full px-4 py-3"
        prefetch={false}
      >
        <div className="flex justify-center items-center">
          <p className="text-sm text-gray-500 underline notranslate">{t("link")}</p>
        </div>
      </Link>
    </div>
  );
};

export default ProfileDetails;
