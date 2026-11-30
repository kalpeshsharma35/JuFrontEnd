import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PhotoGrid } from "@/components/PhotoGrid";
import { VideoGrid } from "@/components/VideoGrid";
import { GiftGrid } from "@/components/GiftGrid";
const sampleGifts = [
  { id: 1, name: "Rose", image: "/gifts/rose.png", price: 10 },
  { id: 2, name: "Diamond", image: "/gifts/diamond.png", price: 50 },
  { id: 3, name: "Teddy", image: "/gifts/teddy.png", price: 30 },
];
const sampleVideos = [
  {
    id: 1,
    thumbnail: "/videos/video1.jpg",
    title: "Dance Performance",
    duration: "3:45",
  },
  {
    id: 2,
    thumbnail: "/videos/video2.jpg",
    title: "Singing Live",
    duration: "2:20",
  },
  {
    id: 3,
    thumbnail: "/videos/video3.jpg",
    title: "Funny Moments",
    duration: "1:15",
  },
];
export const ProfileTabs = () => {
  return (
    <Tabs defaultValue="photos" className="w-full mt-6">
      <TabsList className="grid grid-cols-3 bg-gray-100 rounded-lg mb-4">
        <TabsTrigger value="photos">Photos</TabsTrigger>
        <TabsTrigger value="videos">Videos</TabsTrigger>
        <TabsTrigger value="gifts">Gifts</TabsTrigger>
      </TabsList>

      <TabsContent value="photos">
        <PhotoGrid />
      </TabsContent>
      <TabsContent value="videos">
        <VideoGrid videos={sampleVideos} />
      </TabsContent>
      <TabsContent value="gifts">
        <GiftGrid gifts={sampleGifts} />
      </TabsContent>
    </Tabs>
  );
};
