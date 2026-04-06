import mongoose, { Schema, Document, Model } from "mongoose";

export type AdminRole = "superadmin" | "guide";

export interface IAdmin extends Document {
  username: string;
  password: string;
  role: AdminRole;
  displayName: string;
  refCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const AdminSchema = new Schema<IAdmin>(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["superadmin", "guide"], default: "guide" },
    displayName: { type: String, required: true },
    refCode: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

AdminSchema.index({ refCode: 1 }, { unique: true });

export const Admin: Model<IAdmin> =
  mongoose.models.Admin || mongoose.model<IAdmin>("Admin", AdminSchema);
