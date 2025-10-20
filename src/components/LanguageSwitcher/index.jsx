"use client";

import React, { useEffect, useState } from "react";
import { getCookie, setCookie } from "cookies-next";
import { Menu, MenuButton, MenuItem, MenuItems } from "@headlessui/react";

const COOKIE_NAME = "googtrans";

// Define your supported languages
const languages = [
  { code: "ar", title: "Arabic" },
  { code: "en", title: "English" },
];

function getLanguageValueFromCookie() {
  const existingLanguageCookieValue = getCookie(COOKIE_NAME);
  let languageValue;

  if (existingLanguageCookieValue) {
    const sp = existingLanguageCookieValue.split("/");
    if (sp.length > 2) {
      languageValue = sp[2];
    }
  }

  if (
    typeof window !== "undefined" &&
    window.__GOOGLE_TRANSLATION_CONFIG__ &&
    !languageValue
  ) {
    languageValue = window.__GOOGLE_TRANSLATION_CONFIG__.defaultLanguage;
  }

  return languageValue;
}

const LanguageSwitcher = () => {
  const [currentLanguage, setCurrentLanguage] = useState();
  const [languageConfig, setLanguageConfig] = useState();

  const cookieLocale = getCookie("locale") || "ar";

  const [selectedLanguage, setSelectedLanguage] = useState(
    languages.find((l) => l.code === cookieLocale) || languages[0]
  );

  useEffect(() => {
    const languageValue = getLanguageValueFromCookie();

    if (!getCookie(COOKIE_NAME)) {
      setCookie(COOKIE_NAME, `/auto/ar`);
      setCookie("locale", "ar");
      window.location.reload();
      return;
    }

    if (languageValue) {
      setCurrentLanguage(languageValue);
    }

    if (typeof window !== "undefined" && window.__GOOGLE_TRANSLATION_CONFIG__) {
      setLanguageConfig(window.__GOOGLE_TRANSLATION_CONFIG__);
    }
  }, []);

  if (!currentLanguage || !languageConfig) return null;

  const switchLanguage = (lang) => {
    if (lang === currentLanguage) return;

    // Update both cookies
    setCookie(COOKIE_NAME, `/auto/${lang}`);
    setCookie("locale", lang);

    window.location.reload();
  };

  const currentLangTitle =
    languageConfig.languages.find((l) => l.name === currentLanguage)?.title ??
    currentLanguage;

  return (
    <div className="text-center notranslate">
      <Menu as="div" className="relative inline-block text-left">
        <MenuButton className="inline-flex justify-center w-full rounded-md bg-blue-500 text-white px-4 py-2 text-sm font-medium hover:bg-blue-600 focus:outline-none">
          {currentLangTitle}
        </MenuButton>

        <MenuItems className="absolute right-0 mt-2 origin-top-right divide-y divide-gray-100 bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none z-10">
          {languageConfig.languages.map((ld) => (
            <MenuItem key={ld.name}>
              {({ active }) => (
                <button
                  onClick={() => switchLanguage(ld.name)}
                  className={`${
                    active ? "bg-blue-300" : ""
                  } group flex w-full items-center px-4 py-2 text-sm text-gray-700`}
                >
                  {ld.title}
                </button>
              )}
            </MenuItem>
          ))}
        </MenuItems>
      </Menu>
    </div>
  );
};

export { LanguageSwitcher, COOKIE_NAME, getLanguageValueFromCookie };
