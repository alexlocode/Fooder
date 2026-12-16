import type { Metadata } from "next";
import { FooderLayout } from "./fooder-layout";

export const metadata: Metadata = {
  description: "滑卡探索台北東區餐廳，收藏想吃的店。",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="zh-Hant">
      <body>
        <FooderLayout>{children}</FooderLayout>
      </body>
    </html>
  );
}
