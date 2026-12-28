import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PropertiesService } from '../properties/properties.service';
import { SavedProperty } from './saved-property.schema';

@Injectable()
export class SavedService {
  constructor(
    @InjectModel(SavedProperty.name)
    private readonly saved: Model<SavedProperty>,
    private readonly properties: PropertiesService,
  ) {}

  // Saving the same property again changes nothing.
  async save(propertyId: string, userId: string) {
    const { id } = await this.properties.viewProperty(propertyId);
    const heart = { userId, propertyId: id };

    await this.saved.updateOne(
      heart,
      { $setOnInsert: heart },
      { upsert: true },
    );
  }

  async remove(propertyId: string, userId: string) {
    await this.saved.deleteOne({
      userId,
      propertyId: propertyId.toLowerCase(),
    });
  }

  // For a property that its owner removed.
  async forget(propertyId: string) {
    await this.saved.deleteMany({ propertyId: propertyId.toLowerCase() });
  }

  // The last saved property comes first.
  async list(userId: string) {
    const hearts = await this.saved.find({ userId }).sort({ _id: -1 });
    return this.properties.listByIds(hearts.map((heart) => heart.propertyId));
  }
}
