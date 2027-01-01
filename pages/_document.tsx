import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="ko">
      <Head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <link rel="apple-touch-icon" href="/app-icon-180.png" />
        <meta name="theme-color" content="#8c1027" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
