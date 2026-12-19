import { useState } from "react";
import { FiPlay } from "react-icons/fi";
import Container from "../ui/Container";

function VideoCard({ video }) {
  const [playing, setPlaying] = useState(false);
  const id = video.youtube_id;

  return (
    <div className="aspect-[9/16] overflow-hidden rounded-2xl bg-neutral-900">
      {playing && id ? (
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          allowFullScreen
        />
      ) : (
        <button
          type="button"
          onClick={() => id && setPlaying(true)}
          aria-label={`Play video: ${video.title}`}
          className="relative h-full w-full"
        >
          {id && (
            <img src={`https://i.ytimg.com/vi/${id}/hqdefault.jpg`} alt="" className="h-full w-full object-cover" loading="lazy" />
          )}
          <span className="absolute inset-0 grid place-items-center bg-black/30">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-brand-gold text-black">
              <FiPlay size={24} aria-hidden="true" />
            </span>
          </span>
          <span className="absolute inset-x-0 bottom-0 bg-black/60 p-3 text-left text-sm">{video.title}</span>
        </button>
      )}
    </div>
  );
}

export default function VideosSection({ videos }) {
  if (!videos?.length) return null;
  return (
    <Container>
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {videos.map((v) => (
          <li key={v.id}><VideoCard video={v} /></li>
        ))}
      </ul>
    </Container>
  );
}
