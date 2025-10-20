import Header from "@/components/header";
import ProfileDetails from "@/components/profile/profileDetails";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function generateMetadata() {
  const t = await getTranslations('MyAccount');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const MyAccount = async () => {
  const t = await getTranslations('MyAccount');
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect("/lp/42006");
  }

  return (
    <div className="p-4">
      <Header name={t('title')} />

      <ProfileDetails />
    </div>
  );
};

export default MyAccount;
