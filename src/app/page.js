import Header from "@/components/header";
import Banner from "@/components/banner";
import CategoryList from "@/components/category/categoryList";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations('Home');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

export default function Home() {
  return (
    <div className="">
      <div className="relative">
        <Header />
        <main className="">
          {/* banner section */}
          <Banner />
          {/* categories section */}
          <CategoryList />
          {/* subscriptionPackage section */}
        </main>
      </div>
    </div>
  );
}
