import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { HydratedDocument, Model } from 'mongoose';
import { MOST_PHOTOS, PhotoStore, UploadedPhoto } from '../photos/photo-store';
import {
  Furnishing,
  FURNISHINGS,
  HOME_TYPES,
  HomeType,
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
  deposit?: number; // only for rent
  description: string;
  bedrooms: number;
  bathrooms: number;
  furnishing: Furnishing;
  homeType: HomeType;
  area: number; // in square feet
  draft?: boolean;
  // Only when editing: the names of the old photos to keep.
  photos?: string[];
}

// Everything arrives as text from the address, such as ?city=Kochi&type=rent.
export interface PropertySearch {
  city?: string;
  type?: string;
  homeType?: string;
  minPrice?: string;
  maxPrice?: string;
}

// MongoDB ids have 24 characters: 0 to 9 and a to f.
const ID_PATTERN = /^[0-9a-f]{24}$/i;

const MOST_SHOWN = 50;
const LONGEST_TITLE = 100;
const LONGEST_DESCRIPTION = 2000;
const MOST_ROOMS = 10;
const LARGEST_AREA = 1_000_000; // square feet
const HIGHEST_PRICE = 10_000_000_000; // 1,000 crore rupees

// MongoDB error code for saving something that must not repeat.
const DUPLICATE = 11000;

// Everyone can see these. Listings from before drafts existed have no "draft".
const PUBLISHED = { draft: { $ne: true } };

@Injectable()
export class PropertiesService {
  constructor(
    @InjectModel(Property.name) private readonly properties: Model<Property>,
    private readonly photoStore: PhotoStore,
  ) {}

  async addProperty(
    details: PropertyDetails,
    ownerId: string,
    photos: UploadedPhoto[] = [],
  ) {
    const fields = checkDetails(details, details?.draft === true);
    const photoNames = await this.photoStore.save(photos);

    try {
      const property = await this.properties.create({
        ...fields,
        photos: photoNames,
        ownerId,
      });

      return showProperty(property);
    } catch (error) {
      // Do not keep photos of a property that was not saved.
      await this.photoStore.delete(photoNames);
      throw explainSaveError(error);
    }
  }

  async editProperty(
    id: string,
    details: PropertyDetails,
    ownerId: string,
    newPhotos: UploadedPhoto[] = [],
  ) {
    const property = await this.findMine(id, ownerId);
    // A published property stays published, so buyers do not lose it.
    const draft = property.draft && details?.draft === true;
    const fields = checkDetails(details, draft);

    const oldPhotos = [...property.photos];
    const kept = Array.isArray(details.photos)
      ? oldPhotos.filter((name) => details.photos?.includes(name))
      : oldPhotos;

    if (kept.length + newPhotos.length > MOST_PHOTOS) {
      throw new BadRequestException('Add 5 photos or fewer');
    }

    const added = await this.photoStore.save(newPhotos);

    try {
      // One by one, because Mongoose skips empty values in a whole object.
      for (const [name, value] of Object.entries(fields)) {
        property.set(name, value);
      }
      property.photos = [...kept, ...added];
      await property.save();
    } catch (error) {
      await this.photoStore.delete(added);
      throw explainSaveError(error);
    }

    await this.photoStore.delete(
      oldPhotos.filter((name) => !kept.includes(name)),
    );
    return showProperty(property);
  }

  async removeProperty(id: string, ownerId: string) {
    const property = await this.findMine(id, ownerId);

    await property.deleteOne();
    await this.photoStore.delete(property.photos);
  }

  async listProperties(search: PropertySearch = {}) {
    const properties = await this.properties
      .find({ ...PUBLISHED, ...readSearch(search) })
      .collation(IGNORE_CAPITALS)
      .sort({ _id: -1 }) // newest first
      .limit(MOST_SHOWN);

    return properties.map(showProperty);
  }

  async listMine(ownerId: string) {
    const properties = await this.properties
      .find({ ownerId })
      .sort({ _id: -1 });
    return properties.map(showProperty);
  }

  async viewMine(id: string, ownerId: string) {
    return showProperty(await this.findMine(id, ownerId));
  }

  // Someone else's property gives the same answer as one that does not exist.
  private async findMine(id: string, ownerId: string) {
    const property = ID_PATTERN.test(id)
      ? await this.properties.findOne({ _id: id, ownerId })
      : null;

    if (!property) {
      throw new NotFoundException('Property not found');
    }

    return property;
  }

  // Keeps the order of the ids, and skips properties that no longer exist.
  async listByIds(ids: string[]) {
    const properties = await this.properties.find({
      ...PUBLISHED,
      _id: { $in: ids },
    });
    const byId = new Map(properties.map((property) => [property.id, property]));

    return ids
      .map((id) => byId.get(id))
      .filter((property) => property !== undefined)
      .map(showProperty);
  }

  async viewProperty(id: string) {
    const property = ID_PATTERN.test(id)
      ? await this.properties.findById(id)
      : null;

    if (!property || property.draft) {
      throw new NotFoundException('Property not found');
    }

    return showProperty(property);
  }
}

// Turns the search into a MongoDB filter. What is not chosen is left out.
function readSearch(search: PropertySearch) {
  if (search.city !== undefined && typeof search.city !== 'string') {
    throw new BadRequestException('Choose one city');
  }

  const city = cleanText(search.city);
  const type = PROPERTY_TYPES.find((name) => name === search.type);
  const homeType = HOME_TYPES.find((name) => name === search.homeType);

  if (search.type && !type) {
    throw new BadRequestException('Type must be sale or rent');
  }

  if (search.homeType && !homeType) {
    throw new BadRequestException('Choose apartment, house, villa or studio');
  }

  const price = {
    ...(search.minPrice && { $gte: readPrice(search.minPrice) }),
    ...(search.maxPrice && { $lte: readPrice(search.maxPrice) }),
  };

  return {
    ...(city && { city }),
    ...(type && { type }),
    ...(homeType && { homeType }),
    ...(Object.keys(price).length > 0 && { price }),
  };
}

function readPrice(text: string) {
  const price = Number(text);

  if (!isWhole(price, 0, HIGHEST_PRICE)) {
    throw new BadRequestException('Price must be a whole number');
  }

  return price;
}

// Gives back clean details, ready to save. A draft needs only a title and
// sale or rent, but the details it does have must be right.
function checkDetails(details: PropertyDetails, draft: boolean) {
  const title = cleanText(details?.title);
  const city = cleanText(details?.city);
  const description = cleanText(details?.description);
  const needed = (value: unknown) =>
    !draft || (value !== undefined && value !== null && value !== '');

  if (!title) {
    throw new BadRequestException('Title is required');
  }

  if (title.length > LONGEST_TITLE) {
    throw new BadRequestException('Title must be 100 letters or less');
  }

  if (!city && !draft) {
    throw new BadRequestException('City is required');
  }

  if (needed(details.price)) {
    if (!Number.isInteger(details.price) || details.price <= 0) {
      throw new BadRequestException('Price must be a whole number more than 0');
    }

    if (details.price > HIGHEST_PRICE) {
      throw new BadRequestException('Price must be 1,000 crore or less');
    }
  }

  if (!PROPERTY_TYPES.includes(details.type)) {
    throw new BadRequestException('Type must be sale or rent');
  }

  const forRent = details.type === 'rent';

  if (
    forRent &&
    needed(details.deposit) &&
    !isWhole(details.deposit, 0, HIGHEST_PRICE)
  ) {
    throw new BadRequestException(
      'Deposit must be a whole number from 0 to 1,000 crore',
    );
  }

  if (!description && !draft) {
    throw new BadRequestException('Description is required');
  }

  if (description.length > LONGEST_DESCRIPTION) {
    throw new BadRequestException('Description must be 2,000 letters or less');
  }

  if (needed(details.homeType) && !HOME_TYPES.includes(details.homeType)) {
    throw new BadRequestException('Choose apartment, house, villa or studio');
  }

  if (needed(details.area) && !isWhole(details.area, 1, LARGEST_AREA)) {
    throw new BadRequestException(
      'Area must be a whole number from 1 to 10,00,000 sq ft',
    );
  }

  if (needed(details.bedrooms) && !isWhole(details.bedrooms, 1, MOST_ROOMS)) {
    throw new BadRequestException('Choose 1 to 10 bedrooms');
  }

  if (needed(details.bathrooms) && !isWhole(details.bathrooms, 1, MOST_ROOMS)) {
    throw new BadRequestException('Choose 1 to 10 bathrooms');
  }

  if (needed(details.furnishing) && !FURNISHINGS.includes(details.furnishing)) {
    throw new BadRequestException(
      'Choose furnished, semi-furnished or unfurnished',
    );
  }

  return {
    draft,
    title,
    city: city || undefined,
    price: details.price ?? undefined,
    type: details.type,
    deposit: forRent ? (details.deposit ?? undefined) : undefined,
    description: description || undefined,
    homeType: details.homeType || undefined,
    area: details.area ?? undefined,
    bedrooms: details.bedrooms ?? undefined,
    bathrooms: details.bathrooms ?? undefined,
    furnishing: details.furnishing || undefined,
  };
}

function explainSaveError(error: unknown) {
  return (error as { code?: number }).code === DUPLICATE
    ? new BadRequestException('You have already added this property')
    : error;
}

function cleanText(text: unknown) {
  return typeof text === 'string' ? text.trim() : '';
}

function isWhole(value: unknown, smallest: number, largest: number) {
  return (
    Number.isInteger(value) &&
    (value as number) >= smallest &&
    (value as number) <= largest
  );
}

// Only these details are sent back. The owner's id stays private.
function showProperty(property: HydratedDocument<Property>) {
  return {
    id: property.id as string,
    draft: property.draft ?? false,
    title: property.title,
    city: property.city,
    price: property.price,
    type: property.type,
    deposit: property.deposit,
    description: property.description,
    homeType: property.homeType,
    area: property.area,
    bedrooms: property.bedrooms,
    bathrooms: property.bathrooms,
    furnishing: property.furnishing,
    photos: property.photos ?? [],
  };
}
