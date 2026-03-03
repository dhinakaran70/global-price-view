import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IItem extends Document {
  name: string;
  slug: string;
  category: string;
  unit: string;
  description: string;
  states: string[];
  cities: { name: string; state: string; slug: string }[];
}

const ItemSchema = new Schema<IItem>(
  {
    name: { type: String, required: true, index: true },
    slug: { type: String, required: true, unique: true, index: true },
    category: { type: String, required: true, index: true },
    unit: { type: String, required: true },
    description: { type: String, default: '' },
    states: [{ type: String }],
    cities: [
      {
        name: { type: String },
        state: { type: String },
        slug: { type: String },
      },
    ],
  },
  { timestamps: true }
);

ItemSchema.index({ name: 'text', description: 'text' });

const Item: Model<IItem> =
  mongoose.models.Item || mongoose.model<IItem>('Item', ItemSchema);

export default Item;
