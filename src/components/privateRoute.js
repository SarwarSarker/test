"use client";

import { usePathname, useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import Loader from "./loader/loader";
import { getAccessToken } from "@/utils/helper";
import { setCookie } from "cookies-next";

const PrivateRoute = (WrappedComponent) => {
  return function ProtectedPage(props) {
    const [loading, setLoading] = useState(true);
    const router = useRouter();
    const pathname = usePathname();

    useEffect(() => {
      const token = getAccessToken();

      if (!token) {
        // Store current page URL for redirect after login
        const currentPath = pathname;
        setCookie("redirectAfterLogin", currentPath, { path: "/" });
        router.push("/lp/42006");
      } else {
        setLoading(false);
      }
    }, [router, pathname]);

    if (loading) {
      return <Loader size="12" color="text-red-500" border="border-4" />;
    }

    return <WrappedComponent {...props} />;
  };
};

export default PrivateRoute;
