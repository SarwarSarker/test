import QuizOverview from "@/components/quiz/quizOverview";
import { getTranslations } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function generateMetadata() {
  const t = await getTranslations('QuizOverview');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const QuizOverviewpage = async () => {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;

  if (!accessToken) {
    redirect("/lp/42006");
  }

  return <QuizOverview />;
};

export default QuizOverviewpage;
