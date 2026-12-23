/** @type {import('next').NextConfig} */
const nextConfig = {
  // GitHub Pages sadece sabit dosya yayınlar: site `out/` klasörüne HTML olarak çıkarılır.
  output: "export",
  // `npm run dev` açıkken site aynı ağdaki telefondan da çalışsın (yalnızca geliştirmede geçerli)
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.*.*.*", "*.local"],
  // Sunucu yok; her görselin 400, 800 ve 1600 px sürümü public/img içinde hazır duruyor.
  // next/image ekrana uygun olanı bu loader ile seçer.
  images: {
    loader: "custom",
    loaderFile: "./src/lib/imageLoader.js",
    imageSizes: [400],
    deviceSizes: [800, 1600],
  },
};

export default nextConfig;
