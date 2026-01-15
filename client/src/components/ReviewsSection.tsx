import { Star } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

const reviews = [
  {
    name: "Alex K.",
    date: "Jan 10, 2026",
    rating: 5,
    text: "insane quality! I'm straight-up gatekeeping this site from everyone lol. 5/5, worth every penny. I got my hoodie and i'm gatekeeping this site."
  },
  {
    name: "Temi O.",
    date: "Jan 12, 2026",
    rating: 5,
    text: "This is a rare find – the Crewneck is fire. Only downside is delivery takes a week, but they clearly state that in the policy so no complaints. a rare find the only issue is it takes week for them to deliver which to be honest they did put in their policy! would definitely get more !"
  },
  {
    name: "Jordan M.",
    date: "Jan 14, 2026",
    rating: 5,
    text: "The fit on the oversized hoodie is actually perfect. Usually these things are too boxy but this one hits just right. Print hasn't faded after 3 washes either. High key the best vibe."
  }
];

export function ReviewsSection() {
  return (
    <section className="py-16 md:py-24 bg-gray-50/50 dark:bg-zinc-900/20 border-y border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="font-serif text-3xl md:text-4xl font-bold mb-4">
            What Our Customers Are Saying
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Real feedback from our community
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {reviews.map((review, idx) => (
            <Card key={idx} className="bg-background border-border hover-elevate">
              <CardContent className="pt-6">
                <div className="flex gap-1 mb-4">
                  {[...Array(review.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-primary text-primary" />
                  ))}
                </div>
                <p className="text-gray-700 dark:text-gray-300 italic mb-6 leading-relaxed">
                  "{review.text}"
                </p>
                <div className="flex items-center justify-between mt-auto pt-4 border-t border-border">
                  <span className="font-bold text-sm">{review.name}</span>
                  <span className="text-xs text-muted-foreground">{review.date}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}
