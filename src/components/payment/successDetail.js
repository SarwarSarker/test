"use client";
import { AUTO_SIGNIN, GET_PROFILE } from "@/config/constants/apiConstants";
import apihelper from "@/utils/apiHelper";
import {
  setAccessToken,
  handleRedirectAfterLogin,
  setUserData,
} from "@/utils/helper";
import { deleteCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

const SuccessDetail = () => {
  const t = useTranslations("PaymentStatusPage");

  const [error, setError] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  useEffect(() => {
    deleteCookie("userData", { path: "/" });

    if (!token) {
      router.push("/");
      return;
    }

    const fetchUser = async () => {
      setIsLoading(true);
      try {
        const response = await apihelper.get(`${AUTO_SIGNIN}?token=${token}`);

        if (response.success && response.statusCode === 200) {
          setAccessToken(
            response.data.accessToken,
            response.data.refreshToken,
            response.data.expiresIn
          );
          setIsSuccess(true);

          try {
            const profileResponse = await apihelper.get(GET_PROFILE, {
              headers: { Authorization: `Bearer ${response.data.accessToken}` },
            });
            if (profileResponse && profileResponse.data) {
              setUserData(profileResponse.data);
            }
          } catch (profileErr) {
            // Optionally handle profile fetch error
          }

          // Handle redirect after login
          handleRedirectAfterLogin(router, "/");
        } else {
          setError(response.message || t("paymentSuccess.tokenExpiredMsg"));
          setIsSuccess(false);
        }
      } catch (error) {
        setError(error.message || t("paymentSuccess.generalErrorMsg"));
        setIsSuccess(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [token, router]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen p-4">
        <div className="w-full max-w-2xl p-4 bg-white shadow-2xl sm:p-10 sm:rounded-3xl text-center">
          <p>{t("paymentSuccess.authMsg")}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-2xl p-4 bg-white shadow-2xl sm:p-10 sm:rounded-3xl">
        {isSuccess ? (
          <div className="text-center">
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 bg-green-100 rounded-full">
              <svg
                className="h-12 w-12 text-green-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
                data-slot="icon"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M9 12.75 11.25 15 15 9.75M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"
                ></path>
              </svg>
            </div>
            <h1 className="text-4xl font-extrabold text-green-700 notranslate">
              {t("paymentSuccess.successMsg")}{" "}
            </h1>
            <p className="mt-4 text-lg text-gray-800 notranslate">
              {t("paymentSuccess.confirmMsg")}
            </p>
            <div className="mt-8 text-center">
              <Link
                href="/"
                className="notranslate inline-block px-6 py-2 text-lg font-medium text-white transition-transform rounded-full shadow-lg bg-gradient-to-r from-indigo-600 to-blue-600 hover:scale-105 hover:from-indigo-700 hover:to-blue-700"
              >
                {t("paymentSuccess.continueBtn")}
              </Link>
            </div>
          </div>
        ) : (
          <div className="text-center">
            <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full">
              <svg
                className="h-12 w-12 text-red-600"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                strokeWidth="1.5"
                stroke="currentColor"
                aria-hidden="true"
                data-slot="icon"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z"
                />
              </svg>
            </div>
            <h1 className="text-4xl font-extrabold text-red-700 notranslate">
              {t("paymentSuccess.errorMsg")}
            </h1>
            <p className="mt-4 text-lg text-red-400">{error}</p>
            <div className="mt-8 text-center">
              <Link
                href="/"
                className="notranslate inline-block px-6 py-2 text-lg font-medium text-white transition-transform rounded-full shadow-lg bg-gradient-to-r from-indigo-600 to-blue-600 hover:scale-105 hover:from-indigo-700 hover:to-blue-700"
              >
                {t("paymentSuccess.homeBtn")}
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SuccessDetail;
