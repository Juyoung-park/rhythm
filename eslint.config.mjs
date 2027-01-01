import coreWebVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  { ignores: [".next/**", "node_modules/**", "next-env.d.ts"] },
  ...coreWebVitals,
  {
    rules: {
      "@next/next/no-img-element": "off",
      "@next/next/no-html-link-for-pages": "off",
    },
  },
  {
    // 리뉴얼 3~5단계에서 새로 만들 기존 화면. 그때 이 예외를 지운다.
    files: ["pages/index.tsx", "pages/my-info.tsx", "pages/admin/manage.tsx", "pages/admin/orders.tsx"],
    rules: {
      "react-hooks/immutability": "warn",
      "react-hooks/set-state-in-effect": "warn",
    },
  },
];

export default eslintConfig;
