import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

export const PROPERTY_TYPES = ['sale', 'rent'] as const;
export type PropertyType = (typeof PROPERTY_TYPES)[number];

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
