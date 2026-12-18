/** Static export: the whole site is plain files; every calculation runs in the browser. */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  transpilePackages: ['@astro/engine', '@astro/data', '@astro/i18n'],
};
export default nextConfig;
