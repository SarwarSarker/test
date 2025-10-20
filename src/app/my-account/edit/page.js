import Header from "@/components/header";
import ProfileEdit from "@/components/profile/profileEdit";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function generateMetadata() {
  const t = await getTranslations('EditProfile');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const EditProfile = async () => {
  const t = await getTranslations('EditProfile');

  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect("/lp/42006");
  }

  return (
    <div className="px-4">
      <Header name={t('title')} />

      <ProfileEdit />
    </div>
  );
};

export default EditProfile;
