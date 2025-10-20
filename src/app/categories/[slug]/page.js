import { GET_ALL_CATEGORY } from "@/config/constants/apiConstants";
import Header from "@/components/header";
import SubCategoryCard from "@/components/category/subCategoryCard";
import apiHelperWithoutToken from "@/utils/apiHelperWithoutToken";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const cookieStore = await cookies();
  const categoryId = cookieStore.get("categoryId")?.value;

  if (!categoryId) {
    return {
      title: "Category | Quizmuiz",
    };
  }

  try {
    const response = await apiHelperWithoutToken.get(
      `${GET_ALL_CATEGORY}/${categoryId}`
    );

    // If data is successfully fetched
    if (response.success && response.statusCode === 200) {
      const categoryName = response.data.name || "Category";

      return {
        title: `${categoryName} | Quizmuiz`,
        description: `${categoryName}`,
      };
    } else {
      return {
        title: "Category",
      };
    }
  } catch (error) {
    return {
      title: "Error Loading Category",
    };
  }
}

// SubCategoryId Component
const SubCategoryId = async ({ params }) => {
  const t = await getTranslations('Category');
  const { slug } = await params;
  const categoryName = slug.replace(/-/g, " ");

  return (
    <div className="px-4">
      <Header name={categoryName || t('subCategoryTitle')} />
      <SubCategoryCard />
    </div>
  );
};

export default SubCategoryId;
