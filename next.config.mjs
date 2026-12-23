/** @type {import('next').NextConfig} */
const nextConfig = {
  // 플래너는 public/planner 안의 정적 페이지예요. /planner 주소로 열려요
  async rewrites() {
    return [{ source: '/planner', destination: '/planner/index.html' }];
  },
};

export default nextConfig;
