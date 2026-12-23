import Image from "next/image";
import sizesByName from "@/data/images.json";

/** public/img içindeki bir görsel; boyutunu images.json'dan bilir, yer kayması olmaz. */
export default function Pic({ name, alt = "", ...rest }) {
  const [width, height] = sizesByName[name];
  return <Image src={`/img/${name}`} alt={alt} width={width} height={height} draggable={false} {...rest} />;
}
