"use client";

import {
  GET_PROFILE,
  OTP_VERIFY,
  REGISTER_USER,
} from "@/config/constants/apiConstants";
import { setUser } from "@/GlobalRedux/features/auth/authSlice";
import { useAppDispatch } from "@/GlobalRedux/hooks";
import apihelper from "@/utils/apiHelper";
import apiHelperWithoutToken from "@/utils/apiHelperWithoutToken";
import {
  validatePhoneNumber,
  handleRedirectAfterLogin,
  setUserData,
} from "@/utils/helper";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const Signinform = ({ redirectUrl }) => {
  const t = useTranslations("SignInPage");

  const [step, setStep] = useState(1);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otp, setOtp] = useState({ d1: "", d2: "", d3: "", d4: "" });
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);
  const [countdown, setCountdown] = useState(60);
  const [isPending, startTransition] = useTransition();

  const dispatch = useAppDispatch();
  const router = useRouter();

  // Refs for OTP inputs
  const otpInputs = [useRef(null), useRef(null), useRef(null), useRef(null)];

  useEffect(() => {
    let timer;
    if (step === 2 && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (countdown === 0) {
      clearInterval(timer);
    }

    return () => clearInterval(timer);
  }, [step, countdown]);

  const sendOTP = async () => {
    if (!validatePhoneNumber(phoneNumber)) {
      setErr(t("phoneErrorMessage"));
      return;
    }

    setLoading(true);
    const response = await apiHelperWithoutToken.post(REGISTER_USER, {
      msisdn: phoneNumber,
    });
    setLoading(false);

    if (response.success && response.statusCode === 200) {
      setSuccessMessage(response.message);
      setStep(2);
      setErr();
    } else {
      setSuccessMessage();
      setErr(response.message || t("otpGeneralError"));
    }
  };

  const verifyOTP = async () => {
    setLoading(true);
    const response = await apiHelperWithoutToken.post(OTP_VERIFY, {
      msisdn: phoneNumber,
      otp: otp.d1 + otp.d2 + otp.d3 + otp.d4,
    });
    setLoading(false);

    if (response.success && response.statusCode === 200) {
      dispatch(
        setUser({
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
          expiresIn: response.data.expiresIn,
        })
      );
      setStep(3);
      fetchUser();
    } else {
      setSuccessMessage();
      setErr(response.message || t("otpErrorMessage"));
    }
  };

  const handleOtpChange = (e, index) => {
    const { value } = e.target;
    const updatedOtp = { ...otp };

    // Allow only digits (0-9)
    if (/^\d?$/.test(value)) {
      updatedOtp[`d${index + 1}`] = value;
      setOtp(updatedOtp);

      // Move focus to the next input if a digit is entered
      if (value.length === 1 && index < otpInputs.length - 1) {
        otpInputs[index + 1].current.focus();
      }
    }
  };

  const handleOtpKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const updatedOtp = { ...otp };

      if (otp[`d${index + 1}`]) {
        // Clear the current input instead of moving back
        updatedOtp[`d${index + 1}`] = "";
      } else if (index > 0) {
        // Move focus back only if the field is already empty
        otpInputs[index - 1].current.focus();
      }

      setOtp(updatedOtp);
    }
  };

  const fetchUser = async () => {
    const response = await apihelper.get(GET_PROFILE);

    if (response.success && response.statusCode === 200) {
      setUserData(response.data);
    } else {
      // console.log(response.message || "Failed to get user.");
    }
  };

  const handleSubmit = () => {
    // Prefer prop, then cookie, then default
    if (redirectUrl) {
      startTransition(() => {
        router.push(redirectUrl);
      });
    } else {
      startTransition(() => {
        handleRedirectAfterLogin(router, "/");
      });
    }
  };

  return (
    <>
      <div
        className={`flex justify-center items-center p-5 ${
          step === 3
            ? "absolute top-[40%] left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-20"
            : ""
        }`}
      >
        <form action="#" className="w-full">
          {/* Step 1: Phone Number */}
          {step === 1 && (
            <>
              <label className="text-white text-base font-semibold">
                {t("phoneLabel")}
              </label>
              <input
                type="text"
                className="block w-full py-4 px-4 mb-4 mt-2 border border-[#0D7BFC33] bg-transparent outline-none rounded-xl text-slate-200 placeholder:text-[#FFFFFF80]"
                placeholder={t("phonePlaceholder")}
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
              <button
                type="submit"
                onClick={(e) => {
                  e.preventDefault();
                  sendOTP();
                }}
                className="notranslate w-full rounded-xl font-passionOne border-2 bg-[#5D6CFD33] border-[#949EFF33] text-[#FFFFFF80] hover:text-white hover:bg-[#5D6CFD] hover:border-[#949EFF] px-6 py-2 text-xl font-medium uppercase"
              >
                {loading || isPending ? t("sendingOTP") : t("nextButton")}
              </button>
              {err && <p className="text-red-500 mt-2">{err}</p>}
            </>
          )}

          {/* Step 2: OTP */}
          {step === 2 && (
            <div className="w-full">
              <div className="text-green-500 pb-4">{successMessage}</div>
              <div className="text-blue-200 text-xs mb-2 notranslate">
                {t("otpExpire")}
                <span className="text-yellow-500 mx-1 text-sm">
                  {countdown}
                </span>{" "}
                {t("seconds")}
              </div>
              <label className="text-white text-base font-semibold notranslate">
                {t("otpLabel")}
              </label>
              <div className="flex gap-2 text-center">
                {otpInputs.map((inputRef, index) => (
                  <input
                    key={index}
                    type="tel"
                    className="block w-full text-center py-4 px-4 mb-4 mt-2 border border-[#0D7BFC33] bg-transparent outline-none rounded-xl text-slate-200 placeholder:text-[#FFFFFF80]"
                    placeholder="0"
                    maxLength="1"
                    ref={inputRef}
                    value={otp[`d${index + 1}`]}
                    onChange={(e) => handleOtpChange(e, index)}
                    onKeyDown={(e) => handleOtpKeyDown(e, index)}
                  />
                ))}
              </div>
              <button
                type="submit"
                onClick={(e) => {
                  e.preventDefault();
                  verifyOTP();
                }}
                disabled={!Object.values(otp).every((value) => value !== "")}
                className={`w-full font-passionOne rounded-xl border-2 ${
                  Object.values(otp).every((value) => value !== "")
                    ? "bg-[#5D6CFD] border-[#949EFF] text-white hover:bg-[#4a5ccd]"
                    : "bg-[#5D6CFD33] border-[#949EFF33] text-[#FFFFFF80] cursor-not-allowed"
                } px-6 py-2 text-xl font-medium uppercase notranslate`}
              >
                {loading || isPending ? t("verifyingOTP") : t("verifyButton")}
              </button>
              {err && <p className="text-red-500 mt-2">{err}</p>}
            </div>
          )}

          {/* Step 3: Success Message */}
          {step === 3 && (
            <div className="flex flex-col justify-center items-center w-[300px] mx-auto rounded-[20px] gap-4 py-9 px-4 border bg-gradient-to-b from-[#4703A6] to-[#1B0140]">
              <Image
                src="/assets/images/loginsuccess.svg"
                width={172}
                height={147}
                alt="Success"
              />
              <p className="font-bold text-xl md:text-2xl font-passionOne text-center text-white notranslate">
                {t("loginSuccess")}
              </p>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  handleSubmit();
                }}
                className="notranslate w-full font-passionOne rounded-xl border-2 text-white bg-[#5D6CFD] border-[#949EFF] px-6 py-2 text-xl font-medium uppercase"
              >
                {t("doneButton")}
              </button>
            </div>
          )}
        </form>
      </div>
    </>
  );
};

export default Signinform;
