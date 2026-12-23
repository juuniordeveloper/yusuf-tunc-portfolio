import { absoluteUrl } from "@/data/site";

/** public/img içindeki bir görselin en büyük sürümünün tam adresi. */
export function imageUrl(name) {
  return absoluteUrl(`/img/${name}-1600.webp`);
}
