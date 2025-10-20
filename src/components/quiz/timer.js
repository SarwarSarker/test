"use client";

import {
  getCurrentQuestion,
  setQuizTime,
  toggleTimeRunning,
} from "@/GlobalRedux/features/quiz/quizSlice";
import { useAppDispatch, useAppSelector } from "@/GlobalRedux/hooks";
import { useLocalizedNumberFormatter } from "@/utils/helper";
import { useLocale, useTranslations } from "next-intl";
import Image from "next/image";
import { useState, useEffect } from "react";

const Timer = () => {
  const t = useTranslations("QuizDetails");
  const currentLocale = useLocale();
  const numberFormatter = useLocalizedNumberFormatter();

  const [progress, setProgress] = useState(100);

  const dispatch = useAppDispatch();
  const currentQuestion = useAppSelector(getCurrentQuestion);
  const { quizTime, isTimeRunning } = currentQuestion;

  useEffect(() => {
    let timerInterval;

    if (isTimeRunning && quizTime > 0) {
      timerInterval = setInterval(() => {
        const changetime = quizTime - 1;
        dispatch(setQuizTime(changetime));
      }, 1000);
    } else if (quizTime === 0) {
      dispatch(toggleTimeRunning(false));
      clearInterval(timerInterval);
    }

    return () => clearInterval(timerInterval);
  }, [quizTime, isTimeRunning, dispatch]);

  useEffect(() => {
    setProgress((quizTime / 10) * 100);
  }, [quizTime]);

  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-2">
        <div className="flex gap-1 items-center">
          <Image
            src="/assets/images/icons/Clock.svg"
            width={30}
            height={30}
            alt="Clock icon"
          />
          <p className="text-white text-base font-fontRem notranslate">{t("timeLeft")}</p>
        </div>
        <p className="text-white text-base font-fontRem">
          
          <span className="notranslate">{numberFormatter.format(quizTime)} {t('secondsUnit')}</span>
        </p>
      </div>
      <div>
        <span id="ProgressLabel" className="sr-only notranslate">
          {t("loading")}
        </span>

        <span
          role="progressbar"
          aria-labelledby="ProgressLabel"
          aria-valuenow={progress}
          className="block rounded-full bg-gray-200"
          style={{
            direction: currentLocale === "ar" ? "text-right" : "",
          }}
        >
          <span
            className="block h-3 rounded-full bg-gradient-to-r from-[#EF2929] to-[#1783FB] text-center text-[10px]/4 transition-all duration-1000 ease-linear"
            style={{
              width: `${progress}%`,
              direction: currentLocale === "ar" ? "text-right" : "",
            }}
          ></span>
        </span>
      </div>
    </div>
  );
};

export default Timer;
