import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, ExternalLink, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { format } from "date-fns";

interface Activity {
  id: number;
  title: string;
  description: string;
  coverImageUrl: string | null;
  location: string | null;
  eventDate: Date;
  year: number;
  ticketUrl?: string | null;
}

interface ActivityCarouselProps {
  activities: Activity[];
}

export function ActivityCarousel({ activities }: ActivityCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [touchStart, setTouchStart] = useState(0);
  const [touchEnd, setTouchEnd] = useState(0);
  const [selectedActivity, setSelectedActivity] = useState<Activity | null>(null);
  const autoPlayRef = useRef<NodeJS.Timeout | null>(null);

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % activities.length);
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + activities.length) % activities.length);
  };

  const goToSlide = (index: number) => {
    setCurrentIndex(index);
  };

  // Auto play functionality
  useEffect(() => {
    if (isAutoPlaying) {
      autoPlayRef.current = setInterval(() => {
        nextSlide();
      }, 4000); // Change slide every 4 seconds
    }

    return () => {
      if (autoPlayRef.current) {
        clearInterval(autoPlayRef.current);
      }
    };
  }, [isAutoPlaying, currentIndex, activities.length]);

  // Touch handlers for mobile swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX);
    setIsAutoPlaying(false);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX);
  };

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      // Swipe left
      nextSlide();
    }

    if (touchStart - touchEnd < -75) {
      // Swipe right
      prevSlide();
    }

    setTimeout(() => setIsAutoPlaying(true), 3000);
  };

  const getVisibleActivities = () => {
    const result = [];
    for (let i = -1; i <= 1; i++) {
      const index = (currentIndex + i + activities.length) % activities.length;
      result.push({ activity: activities[index], offset: i });
    }
    return result;
  };

  return (
    <div className="relative w-full">
      {/* Mobile Carousel View */}
      <div className="md:hidden">
        <div 
          className="relative h-[520px] flex items-center justify-center overflow-hidden"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {getVisibleActivities().map(({ activity, offset }) => (
            <div
              key={`${activity.id}-${offset}`}
              className="absolute transition-all duration-500 ease-out"
              style={{
                transform: `translateX(${offset * 100}%) scale(${offset === 0 ? 1 : 0.85})`,
                opacity: offset === 0 ? 1 : 0.4,
                zIndex: offset === 0 ? 10 : 1,
                transition: "all 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
              }}
              onClick={() => offset === 0 && setSelectedActivity(activity)}
            >
              <div className="w-[320px] cursor-pointer">
                <Card className="bg-background border-2 border-border shadow-xl h-[480px] flex flex-col overflow-hidden">
                  {activity.coverImageUrl && (
                    <div className="w-full h-[240px] overflow-hidden">
                      <img 
                        src={activity.coverImageUrl} 
                        alt={activity.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}
                  <CardHeader className="flex-shrink-0 pb-3">
                    <CardTitle className="text-lg text-foreground line-clamp-2 leading-tight">
                      {activity.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-hidden">
                    <p className="text-muted-foreground text-sm line-clamp-4 leading-relaxed">
                      {activity.description}
                    </p>
                    {activity.location && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="line-clamp-1">{activity.location}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </div>
          ))}
        </div>

        {/* Navigation Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              prevSlide();
              setIsAutoPlaying(false);
              setTimeout(() => setIsAutoPlaying(true), 3000);
            }}
            className="rounded-full"
          >
            <ChevronLeft className="w-5 h-5" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => {
              nextSlide();
              setIsAutoPlaying(false);
              setTimeout(() => setIsAutoPlaying(true), 3000);
            }}
            className="rounded-full"
          >
            <ChevronRight className="w-5 h-5" />
          </Button>
        </div>

        {/* Dots Indicator */}
        <div className="flex justify-center gap-2 mt-4">
          {activities.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                goToSlide(index);
                setIsAutoPlaying(false);
                setTimeout(() => setIsAutoPlaying(true), 3000);
              }}
              className={`w-2 h-2 rounded-full transition-all ${
                index === currentIndex 
                  ? "bg-primary w-6" 
                  : "bg-muted-foreground/30"
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Desktop Continuous Scroll View */}
      <div className="hidden md:block">
        <div className="overflow-hidden">
          <div className="flex animate-scroll-left gap-6">
            {/* First set of activities */}
            {activities.map((activity) => (
              <div 
                key={`first-${activity.id}`}
                className="flex-shrink-0 w-[350px] cursor-pointer"
                onClick={() => setSelectedActivity(activity)}
              >
                <Card className="bg-background border-2 border-border hover:shadow-xl transition-all duration-300 h-[480px] flex flex-col overflow-hidden">
                  {activity.coverImageUrl && (
                    <div className="w-full h-[240px] overflow-hidden">
                      <img 
                        src={activity.coverImageUrl} 
                        alt={activity.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <CardHeader className="flex-shrink-0 pb-3">
                    <CardTitle className="text-lg text-foreground line-clamp-2 leading-tight">
                      {activity.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-hidden">
                    <p className="text-muted-foreground text-sm line-clamp-4 leading-relaxed">
                      {activity.description}
                    </p>
                    {activity.location && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="line-clamp-1">{activity.location}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ))}
            {/* Duplicate set for seamless loop */}
            {activities.map((activity) => (
              <div 
                key={`second-${activity.id}`}
                className="flex-shrink-0 w-[350px] cursor-pointer"
                onClick={() => setSelectedActivity(activity)}
              >
                <Card className="bg-background border-2 border-border hover:shadow-xl transition-all duration-300 h-[480px] flex flex-col overflow-hidden">
                  {activity.coverImageUrl && (
                    <div className="w-full h-[240px] overflow-hidden">
                      <img 
                        src={activity.coverImageUrl} 
                        alt={activity.title}
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                      />
                    </div>
                  )}
                  <CardHeader className="flex-shrink-0 pb-3">
                    <CardTitle className="text-lg text-foreground line-clamp-2 leading-tight">
                      {activity.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 overflow-hidden">
                    <p className="text-muted-foreground text-sm line-clamp-4 leading-relaxed">
                      {activity.description}
                    </p>
                    {activity.location && (
                      <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span className="line-clamp-1">{activity.location}</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Detail Dialog */}
      <Dialog open={selectedActivity !== null} onOpenChange={() => setSelectedActivity(null)}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          {selectedActivity && (
            <>
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">{selectedActivity.title}</DialogTitle>
                <DialogDescription className="flex items-center gap-4 text-base mt-2">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-4 h-4" />
                    {format(new Date(selectedActivity.eventDate), "yyyy-MM-dd")}
                  </span>
                  {selectedActivity.location && (
                    <span className="flex items-center gap-1">
                      <MapPin className="w-4 h-4" />
                      {selectedActivity.location}
                    </span>
                  )}
                </DialogDescription>
              </DialogHeader>
              
              {selectedActivity.coverImageUrl && (
                <div className="w-full rounded-lg overflow-hidden">
                  <img 
                    src={selectedActivity.coverImageUrl} 
                    alt={selectedActivity.title}
                    className="w-full h-auto object-cover"
                  />
                </div>
              )}
              
              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold text-lg mb-2">活动详情</h3>
                  <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                    {selectedActivity.description}
                  </p>
                </div>
                
                {selectedActivity.ticketUrl && (
                  <div className="pt-4">
                    <Button 
                      onClick={() => window.open(selectedActivity.ticketUrl!, "_blank")}
                      className="w-full"
                      size="lg"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      购买门票
                    </Button>
                  </div>
                )}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
