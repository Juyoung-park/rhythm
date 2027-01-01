import { Head, Html, Main, NextScript } from "next/document";

export default function Document() {
  return (
    <Html lang="ko">
      <Head>
        <link rel="icon" href="/icon.svg" type="image/svg+xml" />
        <meta name="theme-color" content="#181314" />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
