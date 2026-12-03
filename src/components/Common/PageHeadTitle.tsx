import { useEffect } from "react";

import careConfig from "@careConfig";

export interface IPageTitleProps {
  title: string;
}

export default function PageHeadTitle({ title }: IPageTitleProps) {
  useEffect(() => {
    const prevTitle = document.title;
    if (title) {
      document.title = `${title} | ${careConfig.appTitle}`;
    } else {
      document.title = careConfig.appTitle;
    }
    return () => {
      document.title = prevTitle;
    };
  }, [title]);

  return <></>;
}
