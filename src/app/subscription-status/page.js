import Header from "@/components/header";
import SubscriptionStatusCard from "@/components/subscription/subscriptionStatusCard";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function generateMetadata() {
  const t = await getTranslations('SubscriptionStatus');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const SubscriptionStatus = async () => {
  const t = await getTranslations('SubscriptionStatus');
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect("/lp/42006");
  }


  return (
    <div className="px-4">
      <Header name={t('title')} />

      <SubscriptionStatusCard />
    </div>
  );
};

export default SubscriptionStatus;
