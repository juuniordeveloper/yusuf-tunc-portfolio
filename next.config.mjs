/** @type {import('next').NextConfig} */
const nextConfig = {
  // GitHub Pages sadece sabit dosya yayınlar: site `out/` klasörüne HTML olarak çıkarılır.
  // (Cache Components statik export ile birlikte çalışmadığı için kapalı; projede kullanılmıyordu.)
  output: "export",
  // Sunucu olmadığı için Next'in görsel optimizasyonu çalışmaz; görseller olduğu gibi sunulur
  images: { unoptimized: true },
};

export default nextConfig;
