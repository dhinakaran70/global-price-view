import mongoose, { Schema, Document, Model } from 'mongoose';

export interface IPrice extends Document {
  item_id: mongoose.Types.ObjectId;
  state: string;
  city: string;
  currency: string;
  price: number;
  date: Date;
}

const PriceSchema = new Schema<IPrice>(
  {
    item_id: { type: Schema.Types.ObjectId, ref: 'Item', required: true, index: true },
    state: { type: String, required: true, index: true },
    city: { type: String, default: '' },
    currency: { type: String, default: 'INR' },
    price: { type: Number, required: true },
    date: { type: Date, required: true, index: true },
  },
  { timestamps: true }
);

PriceSchema.index({ item_id: 1, state: 1, date: -1 });
PriceSchema.index({ item_id: 1, date: -1 });

const Price: Model<IPrice> =
  mongoose.models.Price || mongoose.model<IPrice>('Price', PriceSchema);

export default Price;
