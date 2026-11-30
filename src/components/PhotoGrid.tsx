export const PhotoGrid = () => {
    const photos = ["/photo1.jpg", "/photo2.jpg", "/photo3.jpg"];
  
    return (
      <div className="grid grid-cols-3 gap-2">
        {photos.map((src, idx) => (
          <img key={idx} src={src} alt="" className="w-full h-auto rounded-md" />
        ))}
      </div>
    );
  };
  