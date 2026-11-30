import React from "react";

type VideoItem = {
  id: number;
  thumbnail: string;
  title: string;
  duration: string;
};

type Props = {
  videos: VideoItem[];
};
export const VideoGrid = ({ videos }: Props) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
      {videos.map((video) => (
        <div key={video.id} className="relative rounded-xl overflow-hidden shadow-md">
          <img
            src={video.thumbnail}
            alt={video.title}
            className="w-full h-32 sm:h-36 md:h-40 object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1">
            {video.duration}
          </div>
          <div className="text-sm font-medium mt-1 truncate px-1">{video.title}</div>
        </div>
      ))}
    </div>
  );
}
