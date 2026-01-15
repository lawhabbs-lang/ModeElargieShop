import { Star, ChevronLeft, ChevronRight, MessageSquarePlus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Review } from "@shared/schema";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ReviewForm } from "./ReviewForm";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

interface ReviewsSectionProps {
  productId?: string;
}

export function ReviewsSection({ productId }: ReviewsSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFormOpen, setIsFormOpen] = useState(false);

  const { data: reviews = [] } = useQuery<Review[]>({
    queryKey: productId ? ["/api/reviews", { productId }] : ["/api/reviews"],
    queryFn: async () => {
      const url = productId ? `/api/reviews?productId=${productId}` : "/api/reviews";
      const res = await fetch(url);
      if (!res.ok) throw new Error("Failed to fetch reviews");
      return res.json();
    },
  });

  const nextSlide = () => {
    setCurrentIndex((prev) => (prev + 1) % Math.max(1, reviews.length));
  };

  const prevSlide = () => {
    setCurrentIndex((prev) => (prev - 1 + reviews.length) % Math.max(1, reviews.length));
  };

  useEffect(() => {
    if (reviews.length > 1) {
      const timer = setInterval(nextSlide, 5000);
      return () => clearInterval(timer);
    }
  }, [reviews.length]);

  if (reviews.length === 0) {
    return (
      <section className="py-16 md:py-24 bg-gray-50/50 dark:bg-zinc-900/20 border-y border-border">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="font-serif text-3xl font-bold mb-4">Be the first to review</h2>
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button>Leave a Review</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Write a Review</DialogTitle>
              </DialogHeader>
              <ReviewForm productId={productId} onSuccess={() => setIsFormOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>
      </section>
    );
  }

  return (
    <section className="py-16 md:py-24 bg-gray-50/50 dark:bg-zinc-900/20 border-y border-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between mb-12 gap-6 text-center md:text-left">
          <div>
            <h2 className="font-serif text-3xl md:text-4xl font-bold mb-2">
              What Our Customers Are Saying
            </h2>
            <div className="flex items-center justify-center md:justify-start gap-2">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className="w-4 h-4 fill-primary text-primary" />
                ))}
              </div>
              <span className="text-sm font-medium">({reviews.length} reviews)</span>
            </div>
          </div>
          
          <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" className="gap-2">
                <MessageSquarePlus className="w-4 h-4" />
                Write a Review
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Write a Review</DialogTitle>
              </DialogHeader>
              <ReviewForm productId={productId} onSuccess={() => setIsFormOpen(false)} />
            </DialogContent>
          </Dialog>
        </div>

        <div className="relative group">
          <div className="flex transition-transform duration-500 ease-in-out" 
               style={{ transform: `translateX(-${currentIndex * 100}%)` }}>
            {reviews.map((review) => (
              <div key={review.id} className="w-full flex-shrink-0 px-4">
                <Card className="bg-background border-border max-w-2xl mx-auto shadow-sm">
                  <CardContent className="pt-8 pb-10 px-8 text-center">
                    <div className="flex justify-center gap-1 mb-6">
                      {[...Array(review.rating)].map((_, i) => (
                        <Star key={i} className="w-5 h-5 fill-primary text-primary" />
                      ))}
                    </div>
                    <blockquote className="text-xl md:text-2xl text-gray-800 dark:text-gray-200 italic mb-8 leading-relaxed font-serif">
                      "{review.text}"
                    </blockquote>
                    <div className="flex flex-col items-center">
                      <span className="font-bold text-lg">{review.name}</span>
                      <span className="text-sm text-muted-foreground">{review.date}</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {reviews.length > 1 && (
            <>
              <button onClick={prevSlide} className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-4 bg-background border p-2 rounded-full shadow-lg hover:bg-muted transition-colors z-10 opacity-0 group-hover:opacity-100 hidden md:block">
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button onClick={nextSlide} className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-4 bg-background border p-2 rounded-full shadow-lg hover:bg-muted transition-colors z-10 opacity-0 group-hover:opacity-100 hidden md:block">
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <div className="flex justify-center gap-2 mt-8">
            {reviews.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIndex ? "bg-primary w-4" : "bg-muted-foreground/30"
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
