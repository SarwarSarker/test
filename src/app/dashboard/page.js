import Banner from '@/components/banner'
import CategoryList from '@/components/category/categoryList'
import Header from '@/components/header'
import { getTranslations } from 'next-intl/server';
import React from 'react'

export async function generateMetadata() {
  const t = await getTranslations('Home');
  return {
    title: t('metaTitle'),
    description: t('metaDescription'),
  };
}

const Dashboard = () => {
  return (
    <div>
        <div className="relative">
        <Header />
        <main className="">
          {/* banner section */}
          <Banner />
          {/* categories section */}
          <CategoryList />
          {/* subscriptionPackage section */}
        </main>
      </div>
    </div>
  )
}

export default Dashboard