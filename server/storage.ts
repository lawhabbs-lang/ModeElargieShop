// Storage interface for MODE ÉLARGIE e-commerce
// Currently using in-memory storage for simplicity
// Products are fetched from POD providers via APIs

export interface IStorage {
  // Add any persistent storage methods here if needed in the future
  // For now, products come from POD APIs and cart is in localStorage
}

export class MemStorage implements IStorage {
  constructor() {
    // Initialize any storage if needed
  }
}

export const storage = new MemStorage();
