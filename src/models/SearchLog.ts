import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ISearchLog extends Document {
  item_id: mongoose.Types.ObjectId;
  query: string;
  timestamp: Date;
}

const SearchLogSchema = new Schema<ISearchLog>(
  {
    item_id: { type: Schema.Types.ObjectId, ref: 'Item', index: true },
    query: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now, index: true },
  },
  { timestamps: false }
);

const SearchLog: Model<ISearchLog> =
  mongoose.models.SearchLog || mongoose.model<ISearchLog>('SearchLog', SearchLogSchema);

export default SearchLog;
