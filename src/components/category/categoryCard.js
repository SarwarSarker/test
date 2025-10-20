"use client";

import { GET_ALL_CATEGORY } from "@/config/constants/apiConstants";
import apihelper from "@/utils/apiHelper";
import Image from "next/image";
import { useCallback, useEffect, useState, useTransition } from "react";
import StartModal from "../modal/startModal";
import { useRouter } from "next/navigation";
import CategorySkeleton from "../loader/CategorySkeleton";
import { setCookie } from "cookies-next";

const CategoryCard = () => {
  const [category, setCategory] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  const router = useRouter();

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      setIsLoading(true); // Start loading
      setErrorMessage("");
      try {
        const response = await apihelper.get(GET_ALL_CATEGORY);

        if (response.success && response.statusCode === 200) {
          setCategory(response.data);
        } else {
          setErrorMessage(response.message || "Failed to load categories.");
        }
      } catch (err) {
        setErrorMessage("Error fetching categories.");
      } finally {
        setIsLoading(false); // End loading
      }
    };

    fetchCategories();
  }, []);

  // useEffect(() => {
  //   category.forEach((item) => {
  //     if (item.has_subcategories !== 0) {
  //       router.prefetch(`/categories/${item.id}`);
  //     }
  //   });
  // }, [category, router]);

  const handleCategoryClick = (e, item) => {
    e.preventDefault();
    setCookie("categoryId", item.id, { path: "/" });

    if (item.has_subcategories !== 0) {
      startTransition(() => {
        setCookie("lastPlayedId", item.slug, { path: "/" });
        router.push(`/categories/${item.slug}`);
      });
    } else {
      setSelectedCategoryId(item.id);
      setIsModalOpen(true);
    }
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedCategoryId(null);
  };

  const defaultImage = "/assets/images/banner.png";

  return (
    <>
      {isModalOpen && (
        <StartModal onClose={closeModal} categoryId={selectedCategoryId} />
      )}

      {isLoading ? (
        <div className="grid grid-cols-2 gap-4">
          {/* Render skeletons */}
          {[...Array(6)].map((_, index) => (
            <CategorySkeleton key={index} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 mb-5">
          {errorMessage ? (
            <p className="col-span-2 text-center text-lg text-red-500">
              {errorMessage}
            </p>
          ) : category.length === 0 ? (
            <p className="col-span-2 text-center text-lg text-gray-500">
              No categories found.
            </p>
          ) : (
            category.map((item) => (
              <button
                key={item.id}
                className="flex flex-col gap-[6px] cursor-pointer"
                onClick={(e) => handleCategoryClick(e, item)}
              >
                <Image
                  width={300}
                  height={300}
                  src={item.image || defaultImage}
                  alt={item.name}
                  className="w-full rounded-[18px]"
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

export default CategoryCard;
