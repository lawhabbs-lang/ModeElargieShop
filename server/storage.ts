// Storage interface for MODE ÉLARGIE e-commerce
// Currently using in-memory storage for simplicity
// Products are fetched from POD providers via APIs

import { Review, InsertReview } from "@shared/schema";

export interface IStorage {
  getReviews(productId?: string): Promise<Review[]>;
  createReview(review: InsertReview & { id: string, date: string, approved: boolean }): Promise<Review>;
  approveReview(id: string): Promise<void>;
}

export class MemStorage implements IStorage {
  private reviews: Review[] = [];

  constructor() {
    // Initial hardcoded reviews
    this.reviews = [
      {
        id: "rev1",
        name: "Alex K.",
        date: "Jan 10, 2026",
        rating: 5,
        text: "this wears insane! I'm straight-up gatekeeping this site from everyone lol. 5/5, worth every penny. I got the inkrift hoodie and it actually looks even better.",
        approved: true
      },
      {
        id: "rev2",
        name: "Temi O.",
        date: "Jan 12, 2026",
        rating: 5,
        text: "This is a rare find – the Crewneck is fire. Only downside is delivery takes a week, but they clearly state that in the policy so no complaints. would definitely get more !",
        approved: true
      },
      {
        id: "rev3",
        name: "Jordan M.",
        date: "Jan 14, 2026",
        rating: 5,
        text: "The hoodies are perfect. Usually these things are too boxy but this one hits just right. hasn't faded after wash either.",
        approved: true
      }
    ];
  }

  async getReviews(productId?: string): Promise<Review[]> {
    if (productId) {
      return this.reviews.filter(r => r.approved && (r.productId === productId || !r.productId));
    }
    return this.reviews.filter(r => r.approved);
  }

  async createReview(review: Review): Promise<Review> {
    this.reviews.push(review);
    return review;
  }

  async approveReview(id: string): Promise<void> {
    const review = this.reviews.find(r => r.id === id);
    if (review) review.approved = true;
  }
}

export const storage = new MemStorage();
