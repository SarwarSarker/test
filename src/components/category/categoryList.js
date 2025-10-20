import Link from "next/link";
import React from "react";
import CategoryCard from "./categoryCard";
import { getTranslations } from "next-intl/server";

export const dynamic = "force-dynamic";

const CategoryList = async () => {
  const t = await getTranslations('Category');

  return (
    <>
      <div className="bg-[#FFFFFF05] py-6 px-4">
        <div className="flex justify-between items-center pb-3">
          <p className="notranslate font-passionOne text-2xl font-bold text-white">
            {t('title')}
          </p>
          <Link
            href="/categories"
            className="notranslate text-base font-normal text-[#FFC003] underline"
            prefetch={false}
          >
             {t('buttonText')}
          </Link>
        </div>
        <CategoryCard />
      </div>
    </>
  );
};

export default CategoryList;
