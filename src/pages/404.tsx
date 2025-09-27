// this file is for redirect to home in nextjs framework
import { useRouter } from 'next/router';
import { useEffect } from 'react';
import { NextPageWithLayout } from './_app';

const Custom404: NextPageWithLayout = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/', '/', { locale: router.locale });
  }, [router]);

  return null;
};

Custom404.getLayout = (children) => {
  return <>{children}</>;
};

export default Custom404;
