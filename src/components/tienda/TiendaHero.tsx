import Image from "next/image";
import { Tx } from "@/components/ciudad/T";

/** Store hero: the Ponce Leones Store lockup, centred like a shop sign; kept small so products show on the first screen. */
export function TiendaHero() {
  return (
    <header className="container-x pt-8 pb-8 lg:pt-10 lg:pb-10">
      <h1 className="sr-only">
        <Tx es="Tienda oficial: The Ponce Leones Store" en="Official shop: The Ponce Leones Store" />
      </h1>
      <div className="relative mx-auto aspect-[1024/411] w-full max-w-[15rem] sm:max-w-[18rem]">
        <Image
          src="/brand/logo-leones-store.png"
          alt=""
          fill
          preload
          sizes="(min-width: 640px) 288px, 240px"
          quality={90}
          className="object-contain"
        />
      </div>
    </header>
  );
}
