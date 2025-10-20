import { useTranslations } from "next-intl";
import React from "react";

const OperatorList = ({ operator, setOperator }) => {
  const t = useTranslations("Purchase");

  return (
    <div className="flex flex-col gap-2 mb-4 pb-2">
      <label className="text-white text-base font-semibold notranslate">
        {t("operatorLabel")}
      </label>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={() => setOperator(1)}
          className={`flex items-center gap-2 p-4 ${
            operator === 1
              ? "border-2 border-[#5D6CFD] bg-[#252655]"
              : "bg-[#8888881A]"
          } outline-none rounded-xl placeholder:text-[#FFFFFF80] cursor-pointer text-white text-xs`}
        >
          Grameenphone
        </button>
        <button
          type="button"
          onClick={() => setOperator(2)}
          className={`flex items-center gap-2 p-4 ${
            operator === 2
              ? "border-2 border-[#5D6CFD] bg-[#252655]"
              : "bg-[#8888881A]"
          } outline-none rounded-xl placeholder:text-[#FFFFFF80] cursor-pointer text-white text-xs`}
        >
          Banglalink
        </button>

        {/* <button
          type="button"
          onClick={() => setOperator(3)}
          className={`flex items-center gap-2 p-4 ${
            operator === 3
              ? "border-2 border-[#5D6CFD] bg-[#252655]"
              : "bg-[#8888881A]"
          } outline-none rounded-xl placeholder:text-[#FFFFFF80] cursor-pointer text-white text-xs`}
        >
          Airtel
        </button>

        <button
          type="button"
          onClick={() => setOperator(4)}
          className={`flex items-center gap-2 p-4 ${
            operator === 4
              ? "border-2 border-[#5D6CFD] bg-[#252655]"
              : "bg-[#8888881A]"
          } outline-none rounded-xl placeholder:text-[#FFFFFF80] cursor-pointer text-white text-xs`}
        >
          Robi
        </button>

        <button
          type="button"
          onClick={() => setOperator(5)}
          className={`flex items-center gap-2 p-4 ${
            operator === 5
              ? "border-2 border-[#5D6CFD] bg-[#252655]"
              : "bg-[#8888881A]"
          } outline-none rounded-xl placeholder:text-[#FFFFFF80] cursor-pointer text-white text-xs`}
        >
          Teletalk
        </button> */}
      </div>
    </div>
  );
};

export default OperatorList;
