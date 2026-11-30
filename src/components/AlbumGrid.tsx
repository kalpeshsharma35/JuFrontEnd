import React, { useState } from "react";

export type AlbumItem = {
  id: number;
  image_url: string;
  title?: string;
};

type Props = {
  albums: AlbumItem[];
};

export const AlbumGrid = ({ albums }: Props) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const handleNext = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! + 1) % albums.length);
  };

  const handlePrev = () => {
    if (selectedIndex === null) return;
    setSelectedIndex((prev) => (prev! - 1 + albums.length) % albums.length);
  };

  const closeModal = () => setSelectedIndex(null);

  return (
    <>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {albums.map((album, index) => (
          <div
            key={album.id}
            className="relative rounded-xl overflow-hidden shadow-md cursor-pointer"
            onClick={() => setSelectedIndex(index)}
          >
            <img
              src={album.image_url}
              alt={album.title || "Album Image"}
              className="w-full h-32 sm:h-36 md:h-40 object-cover"
            />
            {album.title && (
              <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-50 text-white text-xs px-2 py-1">
                {album.title}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Popover / Modal */}
      {selectedIndex !== null && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={closeModal}
        >
          <div
            className="relative bg-white rounded-lg shadow-lg p-2 max-w-lg w-full flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Image */}
            <img
              src={albums[selectedIndex].image_url}
              alt={albums[selectedIndex].title || "Album Image"}
              className="w-full h-auto rounded-lg"
            />

            {/* Title */}
            {albums[selectedIndex].title && (
              <p className="mt-2 text-center font-medium">
                {albums[selectedIndex].title}
              </p>
            )}

            {/* Close Button */}
            <button
              className="absolute top-2 right-2 text-white bg-red-500 rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600"
              onClick={closeModal}
            >
              ×
            </button>

            {/* Navigation Buttons */}
            <button
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-gray-900"
              onClick={handlePrev}
            >
              ‹
            </button>
            <button
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gray-800 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-gray-900"
              onClick={handleNext}
            >
              ›
            </button>
          </div>
        </div>
      )}
    </>
  );
};
