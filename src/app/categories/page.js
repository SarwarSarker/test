import CategoryCard from "@/components/category/categoryCard";
import Header from "@/components/header";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations('Category');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

export default async function CategoriesPage() {
  const t = await getTranslations('Category');

  return (
    <div className="px-4">
      <Header name={t('title')} />
      <CategoryCard />
    </div>
  );
}
