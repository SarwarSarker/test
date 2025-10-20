import Header from "@/components/header";
import SubscriptionPackageCard from "@/components/subscription/subscriptionPackageCard";
import { GET_TPAY_JS_PLANS } from "@/config/constants/apiConstants";
import apiHelperWithoutToken from "@/utils/apiHelperWithoutToken";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations("SubscriptionPackage");
  return {
    title: t("metaTitle"),
    description: t("metaDescription"),
  };
}

export const dynamic = "force-dynamic";

export default async function Subscription() {
  const t = await getTranslations("SubscriptionPackage");

  let packages = [];
  let error = "";

  try {
    const response = await apiHelperWithoutToken.get(GET_TPAY_JS_PLANS);

    if (response.success && response.statusCode === 200) {
      packages = response.data;
    } else {
      error = response.message;
    }
  } catch (err) {
    error = t('fetchError');
  }

  return (
    <div className="px-4">
      <Header name={t("title")} />
      {packages && packages.length > 0 ? (
        <div>
          {packages.map((packageItem) => (
            <SubscriptionPackageCard
              key={packageItem.id}
              packageItem={packageItem}
              error={error}
            />
          ))}
        </div>
      ) : (
        <p className="notranslate w-full  text-center text-lg text-gray-500">
          {t("error")}
        </p>
      )}
    </div>
  );
}
