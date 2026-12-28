import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export const PROPERTY_TYPES = ['sale', 'rent'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

// Compares text without caring about capital letters.
export const IGNORE_CAPITALS = { locale: 'en', strength: 2 };

@Schema({ timestamps: true })
export class Property {
  // The id of the user in identity-service who added this property.
  @Prop({ required: true })
  ownerId: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  price: number;

  @Prop({ required: true, type: String, enum: PROPERTY_TYPES })
  type: PropertyType;
}

export const PropertySchema = SchemaFactory.createForClass(Property);

// One owner cannot save the same property twice.
PropertySchema.index(
  { ownerId: 1, title: 1, city: 1, price: 1, type: 1 },
  { unique: true, collation: IGNORE_CAPITALS },
);
