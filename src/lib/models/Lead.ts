import mongoose, { Schema, Document, Model } from "mongoose";

export interface ILead extends Document {
  // Step 1: Personal
  name: string;
  email?: string;
  phone?: string;

  // Step 2: Context
  howHeard?: string;
  event?: string;
  onboardedByMember?: string;

  // Step 3: Socials
  discord?: string;
  twitter?: string;
  telegram?: string;
  instagram?: string;

  // Step 4: Intent
  intent: "use" | "design" | "dev" | "other";
  cryptoExperience: "never" | "bought" | "defi" | "professional";
  country?: string;

  // Dev-specific
  devLanguages?: string[];
  devEvmExperience?: string;
  github?: string;

  // Designer-specific
  designCompanyType?: string;

  // Occupation
  isStudent?: boolean;
  university?: string;
  course?: string;
  profession?: string;
  company?: string;
  jobTitle?: string;

  // Qualification
  acceptJobProposals: boolean;

  // Extended (if acceptJobProposals)
  linkedin?: string;
  portfolio?: string;
  salaryExpectation?: string;
  workLanguage?: string;
  availability?: "full-time" | "part-time" | "freelance";
  yearsExperience?: string;

  // Claim
  walletAddress?: string;
  claimCode?: string;
  claimedAt?: Date;

  // Anti-abuse
  sessionToken?: string;
  fingerprint?: string;
  ip?: string;

  // LGPD consent
  consentLgpd: boolean;
  consentLgpdAt?: Date;

  // Referral
  referredBy?: mongoose.Types.ObjectId;
  refCode?: string;

  // Meta
  locale: string;
  currentStep: number;
  completedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const LeadSchema = new Schema<ILead>(
  {
    name: { type: String, required: true },
    email: String,
    phone: String,

    howHeard: String,
    event: String,
    onboardedByMember: String,

    discord: String,
    twitter: String,
    telegram: String,
    instagram: String,

    intent: {
      type: String,
      enum: ["use", "design", "dev", "other"],
    },
    cryptoExperience: {
      type: String,
      enum: ["never", "bought", "defi", "professional"],
    },
    country: String,

    devLanguages: [String],
    devEvmExperience: {
      type: String,
      enum: ["yes", "no", "learning"],
    },
    github: String,

    designCompanyType: String,

    isStudent: Boolean,
    university: String,
    course: String,
    profession: String,
    company: String,
    jobTitle: String,

    acceptJobProposals: { type: Boolean, default: false },

    linkedin: String,
    portfolio: String,
    salaryExpectation: String,
    workLanguage: String,
    availability: {
      type: String,
      enum: ["full-time", "part-time", "freelance"],
    },
    yearsExperience: String,

    walletAddress: String,
    claimCode: String,
    claimedAt: Date,

    // Anti-abuse
    sessionToken: String,
    fingerprint: String,
    ip: String,

    // LGPD consent
    consentLgpd: { type: Boolean, default: false },
    consentLgpdAt: Date,

    // Referral
    referredBy: { type: Schema.Types.ObjectId, ref: "Admin" },
    refCode: String,

    locale: { type: String, default: "pt-BR" },
    currentStep: { type: Number, default: 1 },
    completedAt: Date,
  },
  { timestamps: true, collection: "leads" }
);

// Sparse unique: allows multiple null emails but blocks duplicates
LeadSchema.index({ email: 1 }, { unique: true, sparse: true });
LeadSchema.index({ createdAt: -1 });
LeadSchema.index({ fingerprint: 1 });
LeadSchema.index({ referredBy: 1 });
LeadSchema.index({ refCode: 1 });

export const Lead: Model<ILead> =
  mongoose.models.Lead || mongoose.model<ILead>("Lead", LeadSchema);
