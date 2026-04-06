import mongoose, { Schema, Document, Model } from "mongoose";

export interface IClaimRedemption {
  email: string;
  walletAddress: string;
  leadId?: mongoose.Types.ObjectId;
  claimedAt: Date;
  txHash?: string;
  paidAt?: Date;
}

export interface IClaimCode extends Document {
  code: string;
  event: string;
  amountSOL: number;
  maxUses: number;
  usedCount: number;
  active: boolean;
  createdBy?: mongoose.Types.ObjectId;
  redemptions: IClaimRedemption[];
  createdAt: Date;
  updatedAt: Date;
}

const RedemptionSchema = new Schema<IClaimRedemption>(
  {
    email: { type: String, required: true },
    walletAddress: { type: String, required: true },
    leadId: { type: Schema.Types.ObjectId, ref: "Lead" },
    claimedAt: { type: Date, required: true },
    txHash: String,
    paidAt: Date,
  },
  { _id: false }
);

const ClaimCodeSchema = new Schema<IClaimCode>(
  {
    code: { type: String, required: true, unique: true, uppercase: true },
    event: { type: String, required: true },
    amountSOL: { type: Number, required: true },
    maxUses: { type: Number, required: true },
    usedCount: { type: Number, default: 0 },
    active: { type: Boolean, default: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
    redemptions: [RedemptionSchema],
  },
  { timestamps: true, collection: "claim_codes" }
);

ClaimCodeSchema.index({ code: 1 }, { unique: true });
ClaimCodeSchema.index({ "redemptions.email": 1 });
ClaimCodeSchema.index({ "redemptions.walletAddress": 1 });
ClaimCodeSchema.index({ createdBy: 1 });

export const ClaimCode: Model<IClaimCode> =
  mongoose.models.ClaimCode || mongoose.model<IClaimCode>("ClaimCode", ClaimCodeSchema);
