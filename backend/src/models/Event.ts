import mongoose, { Document, Model, Schema } from 'mongoose';
import { IEvent, EventType } from '../types';

export interface IEventDocument extends IEvent, Document {}

const coordinatesSchema = new Schema(
  { x: { type: Number, required: true }, y: { type: Number, required: true } },
  { _id: false }
);

const viewportSchema = new Schema(
  { width: { type: Number, required: true }, height: { type: Number, required: true } },
  { _id: false }
);

const metadataSchema = new Schema(
  {
    viewport: { type: viewportSchema, required: true },
    browser: { type: String, required: true },
    device_type: { type: String, required: true },
    user_agent: { type: String, required: true },
    referrer: { type: String },
  },
  { _id: false }
);

const eventSchema = new Schema<IEventDocument>(
  {
    session_id: { type: String, required: true },
    event_type: {
      type: String,
      enum: ['page_view', 'click', 'scroll', 'custom'] as EventType[],
      required: true,
    },
    page_url: { type: String, required: true },
    timestamp: { type: Date, required: true },
    coordinates: { type: coordinatesSchema, default: undefined },
    metadata: { type: metadataSchema, required: true },
  },
  { timestamps: true, versionKey: false }
);

// Indexes for performance — documented with rationale
eventSchema.index({ session_id: 1, timestamp: 1 });   // session journey queries (sorted by time)
eventSchema.index({ page_url: 1, event_type: 1 });     // heatmap: filter clicks per URL
eventSchema.index({ event_type: 1, timestamp: -1 });   // event breakdown + recent events
eventSchema.index({ timestamp: -1 });                  // global time-range queries
eventSchema.index({ session_id: 1 });                  // session lookup

export const Event: Model<IEventDocument> = mongoose.model<IEventDocument>('Event', eventSchema);
