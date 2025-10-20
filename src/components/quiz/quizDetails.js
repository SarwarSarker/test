"use client";

import QuizSkeleton from "@/components/loader/QuizSkeleton";
import QuizButton from "@/components/quiz/quizButton";
import Quizcard from "@/components/quiz/quizcard";
import Timer from "@/components/quiz/timer";
import { GET_QUESTION, GET_QUIZ } from "@/config/constants/apiConstants";
import {
  getCurrentQuestion,
  setCurrentQuestion,
  setIsAnswerSubmitted,
  setIsWorngAnswer,
  setIsTimeUp,
  setQuizTime,
  setSelectedAnswer,
  toggleTimeRunning,
  setQuiz,
  getQuiz,
  setSubmitted,
  incrementCurrentQuestion,
} from "@/GlobalRedux/features/quiz/quizSlice";
import { useAppDispatch, useAppSelector } from "@/GlobalRedux/hooks";
import apihelper from "@/utils/apiHelper";
import { getCookie, setCookie } from "cookies-next";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";

const QuizDetails = () => {
  const t = useTranslations("QuizDetails");

  const dispatch = useAppDispatch();
  const router = useRouter();

  const quizDetail = useAppSelector(getQuiz);
  const { questionData, quizTime, isSubmitted, isTimeUp, isWorngAnswer } =
    useAppSelector(getCurrentQuestion);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const categoryId = getCookie("categoryId");
    const subcategoryId = getCookie("subcategoryId");
    const selectedId = subcategoryId || categoryId;

    if (!selectedId) {
      startTransition(() => {
        router.push("/categories");
      });
      return;
    }

    const fetchQuizData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await apihelper.post(
          `${GET_QUIZ}/${selectedId}/start`
        );

        if (response.success && response.statusCode === 200) {
          dispatch(setQuiz(response.data));

          const questionArray = JSON.parse(response.data.question_ids);
          const questionId = questionArray[response.data.current];

          if (questionId) {
            fetchQuestionData(questionId);
          } else {
            setError(t("questionNotFound"));
          }
        } else if (response.error) {
          setError(response.error.data.message);
        } else {
          setError(response.message);
        }
      } catch (err) {
        setError(t("fetchQuizFailed"));
      } finally {
        setIsLoading(false);
      }
    };

    fetchQuizData();
  }, [dispatch, router]);

  const fetchQuestionData = async (questionId) => {
    if (error) return;

    setIsLoading(true);

    try {
      const response = await apihelper.get(`${GET_QUESTION}/${questionId}`);
      if (response.success && response.statusCode === 200) {
        dispatch(setCurrentQuestion(response.data));
      } else {
        setError(response.message || t("fetchQuestionFailed"));
      }
    } catch (err) {
      setError(t("fetchQuestionGenericError"));
    } finally {
      setIsLoading(false);
    }
  };

  const submitAnswer = async (answer, status, submittedOn) => {
    if (isSubmitting) return;
    setIsSubmitting(true);

    try {
      const response = await apihelper.post(
        `${GET_QUIZ}/${quizDetail?.id}/question/${questionData?.id}/submit`,
        { answer, status, submittedOn }
      );

      if (response.success && response.statusCode === 200) {
        dispatch(setIsAnswerSubmitted(true));
        dispatch(toggleTimeRunning(false));
      } else {
        setError(response.message || t("submitAnswerFailed"));
      }
    } catch (err) {
      setError(t("submitAnswerFailed"));
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle time-up
  useEffect(() => {
    if (quizTime === 0 && !isSubmitted && !isTimeUp) {
      dispatch(setIsTimeUp(true));
      submitAnswer("", "not_submitted", 10);
    }
  }, [quizTime, isSubmitted, isTimeUp]);

  // after answer select_submission
  const selectAnswer = (answer) => {
    if (isSubmitted || isTimeUp) return;
    dispatch(setSelectedAnswer(answer));
    dispatch(setSubmitted(true));
    dispatch(toggleTimeRunning(false));

    submitAnswer(answer, "submitted", quizTime === 10 ? 1 : 10 - quizTime);
  };

  const skipCurrentQuestion = () => {
    dispatch(setIsTimeUp(true));
    dispatch(toggleTimeRunning(false));
    submitAnswer("", "skipped", 10);
  };

  const moveToNextQuestion = () => {
    const nextIndex = quizDetail?.current + 1;
    const indexArray = JSON.parse(quizDetail?.question_ids || "[]");

    if (quizDetail?.id) {
      setCookie("quizId", quizDetail.id, { path: "/" });
    }

    if (nextIndex >= indexArray.length) {
      startTransition(() => {
        router.push("/quiz/overview");
      });
      return;
    }

    setIsLoading(true);
    dispatch(setIsWorngAnswer(false));
    dispatch(incrementCurrentQuestion());

    dispatch(setQuizTime(10));
    dispatch(toggleTimeRunning(true));
    dispatch(setIsAnswerSubmitted(true));
    fetchQuestionData(indexArray[nextIndex]);
  };

  if (isLoading) {
    return <QuizSkeleton />;
  }

  if (error) {
    return (
      <>
        <p className="text-red-500 text-center py-4 notranslate">{t("fetchQuizFailed")}</p>
        <div className="flex justify-center">
          <Link
            href="/categories"
            className="notranslate mt-6 py-2 px-8 border border-[#F97F40] rounded text-[#F97F40] hover:bg-[#F97F40] hover:text-white"
            prefetch={false}
          >
            {t("goBackToCategories")}
          </Link>
        </div>
      </>
    );
  }

  return (
    <div>
      <Timer />
      <Quizcard selectAnswer={selectAnswer} />
      <QuizButton
        moveToNextQuestion={moveToNextQuestion}
        skipCurrentQuestion={skipCurrentQuestion}
      />
    </div>
  );
};

export default QuizDetails;
