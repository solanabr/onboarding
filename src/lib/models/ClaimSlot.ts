import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClaimSlot extends Document {
  code: string;
  amount: number;
  claimedBy?: mongoose.Types.ObjectId;
  claimedEmail?: string;
  walletAddress?: string;
  claimedAt?: Date;
  createdAt: Date;
}

const ClaimSlotSchema = new Schema<IClaimSlot>(
  {
    code: { type: String, required: true, unique: true },
    amount: { type: Number, required: true, default: 5 },
    claimedBy: { type: Schema.Types.ObjectId, ref: "Lead" },
    claimedEmail: String,
    walletAddress: String,
    claimedAt: Date,
  },
  { timestamps: true, collection: "claim_slots" }
);

ClaimSlotSchema.index({ code: 1 }, { unique: true });
ClaimSlotSchema.index({ claimedEmail: 1 });

export const ClaimSlot: Model<IClaimSlot> =
  mongoose.models.ClaimSlot || mongoose.model<IClaimSlot>("ClaimSlot", ClaimSlotSchema);
