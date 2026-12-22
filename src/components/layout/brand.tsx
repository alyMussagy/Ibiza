import Link from "next/link";
import Image from "next/image";
export function Brand() {
  return (
    <Link href="/" aria-label="IBIZA — início" className="brand">
      <Image
        src="/brand/ibiza-travel-v2.png"
        alt="IBIZA Travel"
        width={600}
        height={235}
        sizes="200px"
        className="brand-art"
        priority
      />
    </Link>
  );
}
