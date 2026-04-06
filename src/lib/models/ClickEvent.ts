import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClickEvent extends Document {
  leadId?: string;
  eventType: string;
  target: string;
  metadata?: Record<string, string>;
  createdAt: Date;
}

const ClickEventSchema = new Schema<IClickEvent>(
  {
    leadId: String,
    eventType: { type: String, required: true },
    target: { type: String, required: true },
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true }
);

ClickEventSchema.index({ eventType: 1 });
ClickEventSchema.index({ createdAt: -1 });

export const ClickEvent: Model<IClickEvent> =
  mongoose.models.ClickEvent ||
  mongoose.model<IClickEvent>("ClickEvent", ClickEventSchema);
