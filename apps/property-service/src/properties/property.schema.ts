import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export const PROPERTY_TYPES = ['sale', 'rent'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

export const HOME_TYPES = ['apartment', 'house', 'villa', 'studio'] as const;
export type HomeType = (typeof HOME_TYPES)[number];

export const FURNISHINGS = [
  'furnished',
  'semi-furnished',
  'unfurnished',
] as const;
export type Furnishing = (typeof FURNISHINGS)[number];

// Compares text without caring about capital letters.
export const IGNORE_CAPITALS = { locale: 'en', strength: 2 };

@Schema({ timestamps: true })
export class Property {
  // The id of the user in identity-service who added this property.
  @Prop({ required: true })
  ownerId: string;

  @Prop({ required: true })
  title: string;

  // Only the seller can see a draft, and it can still miss details.
  @Prop({ default: false })
  draft: boolean;

  @Prop()
  city?: string;

  @Prop()
  price?: number;

  @Prop({ required: true, type: String, enum: PROPERTY_TYPES })
  type: PropertyType;

  // Only for rent.
  @Prop()
  deposit?: number;

  // Listings added before these fields existed do not have them.
  @Prop()
  description?: string;

  @Prop({ type: String, enum: HOME_TYPES })
  homeType?: HomeType;

  // In square feet.
  @Prop()
  area?: number;

  @Prop()
  bedrooms?: number;

  @Prop()
  bathrooms?: number;

  @Prop({ type: String, enum: FURNISHINGS })
  furnishing?: Furnishing;

  // The file names of the photos. The first one is the cover.
  @Prop({ type: [String], default: [] })
  photos: string[];
}

export const PropertySchema = SchemaFactory.createForClass(Property);

// One owner cannot save the same property twice.
PropertySchema.index(
  { ownerId: 1, title: 1, city: 1, price: 1, type: 1 },
  { unique: true, collation: IGNORE_CAPITALS },
);
