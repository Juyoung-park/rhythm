import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "firebasestorage.googleapis.com" }],
  },
  // 예전 관리자 주소를 즐겨찾기해 둔 경우를 위한 연결.
  async redirects() {
    return [
      { source: "/admin/manage", has: [{ type: "query", key: "tab", value: "consultations" }], destination: "/admin/consultations", permanent: false },
      { source: "/admin/manage", destination: "/admin", permanent: false },
      { source: "/admin/add-product", destination: "/admin/products?form=new", permanent: false },
    ];
  },
};

export default nextConfig;
