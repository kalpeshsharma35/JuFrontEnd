const LeaderboardSkeleton = () => {
    return (
      <div className="animate-pulse space-y-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="flex items-center justify-between bg-white/10 rounded-xl px-3 py-3"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/30 rounded-full" />
              <div>
                <div className="h-3 w-24 bg-white/30 rounded mb-1" />
                <div className="h-3 w-16 bg-white/20 rounded" />
              </div>
            </div>
            <div className="h-3 w-12 bg-white/30 rounded" />
          </div>
        ))}
      </div>
    );
  };
  
  export default LeaderboardSkeleton;
  