import StoreProvider from "@/GlobalRedux/StoreProvider";
import Script from "next/script";
import "./globals.css";
import { NextIntlClientProvider } from "next-intl";
import { getLocale } from "next-intl/server";

export const metadata = {
  title: "Quizmuiz",
  description: "quiz app",
};

export default async function RootLayout({ children }) {
  const locale = await getLocale();
  const dir = locale === "ar" ? "rtl" : "ltr";

  return (
    <html lang={locale} dir={dir}>
      <head>
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-2CGHV0L2HB"
        />

        <Script
          id="google-tag"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-2CGHV0L2HB');
            `,
          }}
        />
        <Script
          async
          src="https://www.googletagmanager.com/gtag/js?id=G-5DVF6E3FRK"
        />
        <Script
          id="google-tag"
          strategy="afterInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('js', new Date());
              gtag('config', 'G-5DVF6E3FRK');
            `,
          }}
        />
        {/* Google Translate Config & Script */}
        <Script
          id="google-translate-config"
          strategy="beforeInteractive"
          dangerouslySetInnerHTML={{
            __html: `
              window.__GOOGLE_TRANSLATION_CONFIG__ = {
                languages: [
                  { title: "English", name: "en" },
                  { title: "Arabic", name: "ar" },
                ],
                defaultLanguage: "en"
              };
              function TranslateInit() {
                if (!window.__GOOGLE_TRANSLATION_CONFIG__) return;
                new google.translate.TranslateElement({
                  pageLanguage: window.__GOOGLE_TRANSLATION_CONFIG__.defaultLanguage,
                  includedLanguages: window.__GOOGLE_TRANSLATION_CONFIG__.languages.map(l => l.name).join(','),
                  layout: google.translate.TranslateElement.InlineLayout.SIMPLE,
                  autoDisplay: false
                }, "google_translate_element");
              }
            `,
          }}
        />
        <Script
          src="//translate.google.com/translate_a/element.js?cb=TranslateInit"
          strategy="afterInteractive"
        />
      </head>
      <body
        className={`font-poppins bg-gradient-to-b from-[#191234] to-[#1A1237]`}
      >
        <div className="max-w-[540px] mx-auto">
          {/*  Google Translate Widget Container */}
          <div id="google_translate_element" style={{ display: "none" }} />

          <StoreProvider>
            <NextIntlClientProvider locale={locale}>
              {children}
            </NextIntlClientProvider>
          </StoreProvider>
        </div>
      </body>
    </html>
  );
}
