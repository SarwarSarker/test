import Footer from "@/components/footer";
import Header from "@/components/header";
import { getTranslations } from "next-intl/server";

export async function generateMetadata() {
  const t = await getTranslations('About');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const About = async () => {
  const t = await getTranslations('About');

  return (
    <div className="px-4">
      <Header name={t('title')} />
      <div className="text-white py-4 mb-24">
        <p className="text-sm text-justify mb-3 notranslate">
          {t('textOne')}
        </p>

        <p className="text-sm text-justify mb-3 notranslate">
          {t('textTwo')}
        </p>
      </div>
      <Footer />
    </div>
  );
};

export default About;
