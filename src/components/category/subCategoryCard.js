"use client";

import { GET_ALL_CATEGORY } from "@/config/constants/apiConstants";
import Image from "next/image";
import { useEffect, useState } from "react";
import StartModal from "../modal/startModal";
import CategorySkeleton from "../loader/CategorySkeleton";
import apiHelperWithoutToken from "@/utils/apiHelperWithoutToken";
import { getCookie } from "cookies-next";
import { useRouter } from "next/navigation";

const SubCategoryCard = () => {
  const [subcategory, setSubcategory] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSubCategoryId, setSelectedSubCategoryId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  const router = useRouter();

  const categoryId = getCookie("categoryId");

  useEffect(() => {
    if (!categoryId) {
      router.push("/categories");
    }
  }, [categoryId, router]);

  // Fetch subcategories
  useEffect(() => {
    if (!categoryId) {
      return;
    }

    const fetchSubcategories = async () => {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const response = await apiHelperWithoutToken.get(
          `${GET_ALL_CATEGORY}/${categoryId}/subcategories`
        );
        if (response.success && response.statusCode === 200) {
          setSubcategory(response.data);
        } else {
          setErrorMessage(response.message);
        }
      } catch (err) {
        setErrorMessage("Error fetching subcategories.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSubcategories();
  }, [categoryId]);

  const handleSubCategoryClick = (e, item) => {
    e.preventDefault();
    setSelectedSubCategoryId(item.id);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  const defaultImage = "/assets/images/banner.png";

  return (
    <>
      {isModalOpen && (
        <StartModal onClose={closeModal} categoryId={categoryId} subcategoryId={selectedSubCategoryId} />
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {/* Render skeletons */}
          {[...Array(5)].map((_, index) => (
            <CategorySkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 mb-5">
          {errorMessage ? (
            <p className="col-span-2 text-center text-lg text-red-500">
              {errorMessage}
            </p>
          ) : subcategory.length === 0 ? (
            <p className="col-span-2 text-center text-lg text-gray-500">
              No subcategories found.
            </p>
          ) : (
            subcategory.map((item) => (
              <button
                className="flex flex-col gap-[6px] cursor-pointer"
                key={item.id}
                onClick={(e) => handleSubCategoryClick(e, item)}
              >
                <Image
                  width={300}
                  height={300}
                  src={item.image || defaultImage}
                  alt=""
                  className="w-full rounded-[18px]"
                  priority
                  onError={(e) => {
                    e.target.src = defaultImage;
                  }}
                  unoptimized
                />
                <p className="text-base font-semibold text-white">
                  {item.name}
                </p>
              </button>
            ))
          )}
        </div>
      )}
    </>
  );
};

export default SubCategoryCard;
