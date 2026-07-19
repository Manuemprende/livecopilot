export interface Product {
  title: string;
  price: string;
  currency: string;
  stock: string;
  url?: string;
  description: string;
  benefits: string;
  objections: string;
  shipping: string;
  warranty: string;
  discount: string;
  targetAudience: string;
  imageUrl?: string;
}

export interface CommentLog {
  id: string;
  timestamp: string;
  comment: string;
  intent: string;
  action: string;
  reply: string;
  confidence: number;
  read?: boolean;
}

export type SellerTone = 'entusiasta' | 'profesional' | 'gracioso' | 'urgente' | 'empatico' | 'directo';

export interface PitchLog {
  id: string;
  timestamp: string;
  pitch: string;
}
