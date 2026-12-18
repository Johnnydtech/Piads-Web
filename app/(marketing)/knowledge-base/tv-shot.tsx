"use client";

import * as Dialog from "@radix-ui/react-dialog";
import Image from "next/image";
import { Expand, X } from "lucide-react";

export function TvShot({ file, alt, caption }: { file: string; alt: string; caption: string }) {
  const src = `/guides/${file}.png`;
  return (
    <figure className="min-w-0">
      <Dialog.Root>
        <Dialog.Trigger
          aria-label={`Enlarge screenshot. ${caption}`}
          className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border-[5px] border-[#17221f] bg-[#17221f] shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-primary"
        >
          <Image src={src} width={1280} height={720} alt={alt} unoptimized className="h-auto w-full" />
          <span className="absolute bottom-2 right-2 rounded-full bg-black/70 p-2 text-white group-hover:bg-black">
            <Expand size={17} aria-hidden="true" />
          </span>
        </Dialog.Trigger>
        <figcaption className="mt-3 text-sm leading-relaxed text-muted-foreground">{caption}</figcaption>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-[200] bg-black/85" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed left-1/2 top-1/2 z-[201] w-[96vw] max-w-[1400px] -translate-x-1/2 -translate-y-1/2 text-white"
          >
            <div className="mb-2 flex items-center justify-between gap-3">
              <Dialog.Title className="pl-2 text-sm font-semibold leading-snug sm:text-base">
                {caption}
              </Dialog.Title>
              <Dialog.Close
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white text-black focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-white"
                aria-label="Close screenshot"
              >
                <X size={20} aria-hidden="true" />
              </Dialog.Close>
            </div>
            <div
              dir={file === "pairing" ? "rtl" : "ltr"}
              className="max-h-[72dvh] overflow-auto rounded-lg focus-visible:outline focus-visible:outline-white"
              tabIndex={0}
              role="region"
              aria-label="Screenshot. Scroll to see the whole image."
            >
              <Image
                alt={alt}
                src={src}
                width={1280}
                height={720}
                unoptimized
                className="mx-auto h-auto w-full min-w-[660px] max-w-none sm:max-h-[72dvh] sm:min-w-0 sm:object-contain"
              />
            </div>
            <p className="mt-2 text-center text-xs text-white sm:hidden">
              Swipe across the screenshot to see both sides.
            </p>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </figure>
  );
}
