"use client";

import { useState, useEffect } from "react";
import UnsubscribeModal from "@/components/modal/unsubscribeModal";
import Link from "next/link";
import { formatDateToCustomString } from "@/utils/helper";
import useApiFetch from "@/hooks/useApiFetch";
import { GET_PROFILE } from "@/config/constants/apiConstants";
import { useLocale, useTranslations } from "next-intl";

const SubscriptionStatusCard = () => {
  const t = useTranslations("SubscriptionStatus");
  const currentLocale = useLocale();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [user, setUser] = useState(null);
  const [isRefetching, setIsRefetching] = useState(false);

  const { data: apiUserData, refetch } = useApiFetch(GET_PROFILE);

  useEffect(() => {
    setUser(apiUserData);
    if (apiUserData && isRefetching) {
      setIsRefetching(false);
    }
  }, [apiUserData, isRefetching]);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  const handleFeedback = (msg) => {
    setFeedbackMessage(msg);
    refetch();
    setIsRefetching(true);
  };

  const validDate = user?.subscription?.validTill
    ? formatDateToCustomString(user.subscription.validTill)
    : null;
  const today = new Date();
  const isSubscriptionActive = user?.subscription?.validTill
    ? new Date(user.subscription.validTill) > today
    : false;

  return (
    <div>
      {/* Feedback message */}
      {feedbackMessage && (
        <p className="text-green-500 text-center text-sm mb-4">
          {feedbackMessage}
        </p>
      )}
      <div className="flex flex-col items-center w-full gap-[12px] mb-9">
        {user ? (
          <>
            {/* User phone number */}
            <div className="w-full px-[17px] py-[13px] border border-[#0D7BFC33] rounded-2xl bg-[#FFFFFF0F]">
              <p className="text-center text-sm py-[9px] text-white min-h-9">
                {user.msisdn ? `${user.msisdn}` : t("phoneNumError")}
              </p>
            </div>

            {/* Subscription validity */}
            <div className="w-full px-[17px] py-[13px] border border-[#0D7BFC33] rounded-2xl bg-[#FFFFFF0F]">
              <p className="text-center text-sm py-[9px] text-white min-h-9">
                {t("validity")} :{" "}
                <span
                  style={{
                    direction: currentLocale === "ar" ? "ltr" : "",
                    unicodeBidi: "isolate",
                  }}
                  className="notranslate"
                >
                  {validDate || t("NA")}
                </span>
              </p>
            </div>
          </>
        ) : (
          ""
        )}

        <div className="py-4 mb-24">
          <p className="text-sm text-[#868686] text-justify mb-6 notranslate">
            {t("textOne")}
          </p>
          <p className="text-sm text-[#868686] text-justify mb-6 notranslate">
            {t("textTwo")}
          </p>
          <p className="text-sm text-[#868686] text-justify mb-6 notranslate">
            {t("textThree")}
          </p>
          <p className="text-sm text-[#868686] text-justify mb-6 notranslate">
            {t("textFour")}
          </p>
          <p className="text-sm text-[#868686] text-justify mb-6 notranslate">
            {t("textFive")}{" "}
            <button
              onClick={openModal}
              disabled={!isSubscriptionActive}
              className={`text-base font-bold underline text-[#495aff] notranslate ${
                isSubscriptionActive ? "" : "cursor-not-allowed"
              }`}
            >
              {t("CancelBtn")}
            </button>
          </p>

          {isModalOpen && (
            <UnsubscribeModal
              handleClose={closeModal}
              handleMessage={handleFeedback}
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default SubscriptionStatusCard;
