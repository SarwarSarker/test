import Signinform from "@/components/signin/signinform";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";

export async function generateMetadata() {
  const t = await getTranslations('SignInPage');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const Registration = () => {
  const cookieStore = cookies();
  const redirectUrl = cookieStore.get("redirectAfterLogin")?.value;

  return (
    <>
      <div className="bg-[url('/assets/images/banner_spa.png')] h-[290px] bg-cover bg-no-repeat relative z-10">
        
      </div>

      <Signinform redirectUrl={redirectUrl} />
    </>
  );
};

export default Registration;
