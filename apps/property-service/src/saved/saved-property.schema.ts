import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

// One heart: this user saved this property.
@Schema({ timestamps: true })
export class SavedProperty {
  @Prop({ required: true })
  userId: string;

  @Prop({ required: true })
  propertyId: string;
}

export const SavedPropertySchema = SchemaFactory.createForClass(SavedProperty);

SavedPropertySchema.index({ userId: 1, propertyId: 1 }, { unique: true });
