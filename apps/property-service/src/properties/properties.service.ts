import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model } from 'mongoose';
import {
  IGNORE_CAPITALS,
  Property,
  PROPERTY_TYPES,
  PropertyType,
} from './property.schema';

export interface PropertyDetails {
  title: string;
  city: string;
  price: number;
  type: PropertyType;
}

// MongoDB ids have 24 characters: 0 to 9 and a to f.
const ID_PATTERN = /^[0-9a-f]{24}$/i;

const MOST_SHOWN = 50;
const LONGEST_TITLE = 100;
const HIGHEST_PRICE = 10_000_000_000; // 1,000 crore rupees

// MongoDB error code for saving something that must not repeat.
const DUPLICATE = 11000;

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name) private readonly properties: Model<Property>,
  ) {}

  async addProperty(details: PropertyDetails, ownerId: string) {
    const title = cleanText(details?.title);
    const city = cleanText(details?.city);

    if (!title) {
      throw new BadRequestException('Title is required');
    }

    if (title.length > LONGEST_TITLE) {
      throw new BadRequestException('Title must be 100 letters or less');
    }

    if (!city) {
      throw new BadRequestException('City is required');
    }

    if (!Number.isInteger(details.price) || details.price <= 0) {
      throw new BadRequestException('Price must be a whole number more than 0');
    }

    if (details.price > HIGHEST_PRICE) {
      throw new BadRequestException('Price must be 1,000 crore or less');
    }

    if (!PROPERTY_TYPES.includes(details.type)) {
      throw new BadRequestException('Type must be sale or rent');
    }

    const property = await this.saveProperty({
      title,
      city,
      price: details.price,
      type: details.type,
      ownerId,
    });

    return showProperty(property);
  }

  private async saveProperty(property: Property) {
    try {
      return await this.properties.create(property);
    } catch (error) {
      if ((error as { code?: number }).code === DUPLICATE) {
        throw new BadRequestException('You have already added this property');
      }

      throw error;
    }
  }

  async listProperties(city?: string) {
    if (city !== undefined && typeof city !== 'string') {
      throw new BadRequestException('Choose one city');
    }

    const cityName = cleanText(city);
    const properties = await this.properties
      .find(cityName ? { city: cityName } : {})
      .collation(IGNORE_CAPITALS)
      .sort({ _id: -1 }) // newest first
      .limit(MOST_SHOWN);

    return properties.map(showProperty);
  }

  async viewProperty(id: string) {
    const property = ID_PATTERN.test(id)
      ? await this.properties.findById(id)
      : null;

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return showProperty(property);
  }
}

function cleanText(text: unknown) {
  return typeof text === 'string' ? text.trim() : '';
}

// Only these details are sent back. The owner's id stays private.
function showProperty(property: HydratedDocument<Property>) {
  return {
    id: property.id as string,
    title: property.title,
    city: property.city,
    price: property.price,
    type: property.type,
  };
}
