import { useEffect } from "react";
import { siteName } from "@/lib/site/seo";

const usePageTitle = (title: string) => {
  useEffect(() => {
    const before = document.title;
    const own = `${title} · ${siteName}`;
    document.title = own;
    return () => {
      if (document.title === own) {
        document.title = before;
      }
    };
  }, [title]);
};

export { usePageTitle };
