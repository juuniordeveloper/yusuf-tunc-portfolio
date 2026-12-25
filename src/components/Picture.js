import Image from "next/image";
import images from "@/data/images.json";

/** public/img içindeki bir görsel; ölçüsü images.json'dan gelir, yer önceden ayrılır. */
export default function Picture({ name, alt = "", sizes = "100vw", ...rest }) {
  const [width, height] = images[name];
  return <Image src={`/img/${name}`} width={width} height={height} alt={alt} sizes={sizes} {...rest} />;
}

/** Görselin en-boy oranı (CSS'te --ratio olarak kullanılır). */
export function ratioOf(name) {
  const [width, height] = images[name];
  return width / height;
}
