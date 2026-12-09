"use client";

import { X } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PlayIcon } from "@/components/icons";
import { CiudadHeading, DuoImage } from "@/components/ciudad/parts";
import { useLocale } from "@/lib/i18n/LocaleProvider";
import type { Video } from "@/lib/types";

type Open = { kind: "video"; video: Video } | { kind: "photo"; src: string; index: number } | null;

export function CiudadMedia({ videos, photos }: { videos: Video[]; photos: string[] }) {
  const { t } = useLocale();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLElement | null>(null);
  const [open, setOpen] = useState<Open>(null);

  const shownVideos = videos.slice(0, 4);
  const shownPhotos = photos.slice(0, 6);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  if (!shownVideos.length && !shownPhotos.length) return null;

  function show(next: NonNullable<Open>, trigger: HTMLElement) {
    triggerRef.current = trigger;
    setOpen(next);
  }

  function onClose() {
    setOpen(null);
    triggerRef.current?.focus();
  }

  const photoAlt = (i: number) => `${t.ciudad.photoAlt} ${i + 1}`;

  return (
    <section aria-labelledby="cd-media-title" className="py-14 sm:py-20 lg:py-28">
      <div className="container-x">
        <CiudadHeading
          size="lg" id="cd-media-title" kicker={t.ciudad.mediaKicker} title={t.ciudad.mediaTitle} />

        {shownVideos.length ? (
          <>
            <h3 className="mb-5 font-heritage text-xs tracking-[0.28em] uppercase sm:text-[0.8125rem]">{t.ciudad.videos}</h3>
            {/* Phones: a swipeable row of 16:9 cards (no letterbox bars); wider screens: the poster grid. */}
            <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-3 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-x-6 sm:gap-y-8 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-4">
              {shownVideos.map((video) => (
                <li key={video.youtubeId} className="w-[82%] shrink-0 snap-start sm:w-auto">
                  <button
                    type="button"
                    onClick={(e) => show({ kind: "video", video }, e.currentTarget)}
                    aria-haspopup="dialog"
                    className="cd-reveal group block w-full text-left"
                  >
                    <span className="cd-mount block">
                      <span className="relative block aspect-video w-full sm:aspect-[3/4]">
                        <DuoImage
                          src={`https://i.ytimg.com/vi/${video.youtubeId}/hqdefault.jpg`}
                          alt=""
                          sizes="(min-width: 1024px) 280px, (min-width: 640px) 46vw, 82vw"
                          quality={60}
                          className="cd-panel absolute inset-0"
                        />
                        <span className="absolute inset-0 z-10 grid place-items-center">
                          <span className="grid size-14 place-items-center rounded-full border-2 border-bone bg-ink text-bone transition group-hover:scale-110 group-hover:bg-crimson">
                            <PlayIcon className="ml-0.5 size-6" />
                          </span>
                        </span>
                      </span>
                    </span>
                    <span className="mt-3 block border-t-[3px] border-ink pt-2 font-wordmark text-lg leading-tight uppercase sm:text-xl">
                      <span className="sr-only">{t.ciudad.playVideo}: </span>
                      {video.title}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}

        {shownPhotos.length ? (
          <>
            <h3 className="mt-14 mb-5 font-heritage text-xs tracking-[0.28em] uppercase sm:text-[0.8125rem]">{t.ciudad.photos}</h3>
            <ul className="grid grid-cols-3 gap-3 sm:gap-4 lg:grid-cols-6">
              {shownPhotos.map((src, i) => (
                <li key={src}>
                  <button
                    type="button"
                    onClick={(e) => show({ kind: "photo", src, index: i }, e.currentTarget)}
                    aria-haspopup="dialog"
                    aria-label={photoAlt(i)}
                    className="cd-reveal block w-full"
                  >
                    <span className="relative block aspect-[3/4] w-full">
                      <DuoImage src={src} alt="" sizes="(min-width: 1024px) 190px, 31vw" quality={60} className="cd-panel absolute inset-0" />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : null}
      </div>

      <dialog
        ref={dialogRef}
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) setOpen(null);
        }}
        aria-label={open?.kind === "video" ? open.video.title : open?.kind === "photo" ? photoAlt(open.index) : undefined}
        className="cd-dark m-auto w-[min(92vw,60rem)] max-w-none bg-transparent p-0 text-bone backdrop:bg-ink/85"
      >
        {open ? (
          <div className="bg-ink p-2 sm:p-3">
            <div className="mb-2 flex items-center justify-between gap-4">
              <p className="min-w-0 truncate px-2 font-wordmark text-lg uppercase">
                {open.kind === "video" ? open.video.title : photoAlt(open.index)}
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setOpen(null)}
                aria-label={open.kind === "video" ? t.ciudad.closeVideo : t.gameday.closeModal}
                className="grid size-11 shrink-0 place-items-center rounded-full border border-bone/40 transition hover:bg-bone hover:text-ink"
              >
                <X className="size-5" aria-hidden />
              </button>
            </div>
            {open.kind === "video" ? (
              <div className="relative aspect-video w-full">
                <iframe
                  className="absolute inset-0 size-full"
                  src={`https://www.youtube-nocookie.com/embed/${open.video.youtubeId}?autoplay=1&rel=0`}
                  title={open.video.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ) : (
              <div className="relative aspect-[3/2] w-full">
                <Image src={open.src} alt={photoAlt(open.index)} fill sizes="92vw" quality={90} className="object-contain" />
              </div>
            )}
          </div>
        ) : null}
      </dialog>
    </section>
  );
}
