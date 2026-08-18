import withFlowbiteReact from "flowbite-react/plugin/nextjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: {
    // Vercel build k waqt ESLint errors ko ignore karega
    ignoreDuringBuilds: true,
  },
};

export default withFlowbiteReact(nextConfig);
