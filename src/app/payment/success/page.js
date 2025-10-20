import SuccessDetail from "@/components/payment/successDetail";
import { getTranslations } from "next-intl/server";
import React from "react";


export async function generateMetadata() {
  const t = await getTranslations('PaymentStatusPage');
  return {
    title: t('paymentSuccess.metaTitle'),
    description: t('metaDescription'),
  };
}

const PaymentSuccessPage = async () => {

  return (
    <>
      <SuccessDetail />
    </>
  );
};

export default PaymentSuccessPage;
