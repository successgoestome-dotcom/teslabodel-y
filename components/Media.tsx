import type { MediaSpec } from "@/data/types";
import { IMG, cx } from "@/lib/cx";
import { Video } from "./Video";

/** Зураг эсвэл видео агуулсан бөөрөнхий булантай хүрээ. */
export function Media({ media, className, full }: { media: MediaSpec; className?: string; full?: boolean }) {
  return (
    <div
      className={cx(
        "relative overflow-hidden rounded-lg bg-media",
        full && "mt-12 [&>img]:max-h-[80vh] [&>video]:max-h-[80vh]",
        className,
      )}
    >
      {media.video ? (
        <Video src={media.video} tablet={media.tablet} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="h-full w-full object-cover" src={IMG(media.img!)} alt={media.alt ?? ""} />
      )}
    </div>
  );
}
