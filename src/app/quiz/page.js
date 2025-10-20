import Header from "@/components/header";
import QuizDetails from "@/components/quiz/quizDetails";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function generateMetadata() {
  const t = await getTranslations('QuizDetails');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const Quizpage = async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const userData = cookieStore.get("userData")?.value;

  const subscription = userData?.subscription || {};
  const status = subscription?.validTill;

  if (!accessToken) {
    redirect("/lp/42006");
    return; 
  }

  const today = new Date();
  
  if (new Date(status) < today) {
    redirect("/subscription-package");
    return;
  }

  return (
    <div>
      <Header />

      <QuizDetails />
    </div>
  );
};

export default Quizpage;
