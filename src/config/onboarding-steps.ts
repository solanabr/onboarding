/**
 * ═══════════════════════════════════════════════════════════════════════════════
 * ONBOARDING STEPS CONFIGURATION
 * ═══════════════════════════════════════════════════════════════════════════════
 *
 * This file defines the entire onboarding flow. When you fork/clone this repo,
 * this config + the step components in `src/app/[locale]/onboarding/page.tsx`
 * are the TWO places you'll edit to customize your onboarding.
 *
 * ─── HOW TO ADD A FIELD TO AN EXISTING STEP ─────────────────────────────────
 *
 *   1. Add the field name to the step's `fields` array below
 *   2. If mandatory, also add it to `requiredFields`
 *   3. Add the field to the `FormData` interface in onboarding/page.tsx
 *   4. Add the field to `LeadSchema` in src/lib/models/Lead.ts
 *   5. Add the field to the Zod `updateSchema` in src/app/api/leads/route.ts
 *   6. Add the input UI inside the step component in onboarding/page.tsx
 *   7. Add i18n label/placeholder keys in src/messages/pt-BR.json and en.json
 *
 * ─── HOW TO REMOVE A FIELD ──────────────────────────────────────────────────
 *
 *   1. Remove it from `fields` and `requiredFields` below
 *   2. Remove the input UI from the step component
 *   3. (Optional) Remove from FormData, Lead model, and Zod schemas
 *
 * ─── HOW TO ADD A NEW STEP ──────────────────────────────────────────────────
 *
 *   1. Add a new StepDefinition to the STEPS array below
 *   2. Create a new step component (e.g. StepMyNew) in onboarding/page.tsx
 *   3. Add the component to the render switch in the main component
 *   4. Update getNextStep() and getPrevStep() to include the new step
 *   5. Update TOTAL_VISIBLE_STEPS if the new step is always shown
 *   6. Add i18n keys for the new step's title, subtitle, and field labels
 *   7. Add any new fields to the Lead model + Zod schemas
 *
 * ─── HOW TO REMOVE A STEP ──────────────────────────────────────────────────
 *
 *   1. Remove the StepDefinition from STEPS
 *   2. Remove or comment out the component from the render switch
 *   3. Update getNextStep() and getPrevStep() to skip the removed step
 *   4. Decrease TOTAL_VISIBLE_STEPS if it was a visible step
 *
 * ─── HOW TO REORDER STEPS ──────────────────────────────────────────────────
 *
 *   1. Change the `id` values in STEPS
 *   2. Update getNextStep() and getPrevStep() to match the new order
 *   3. Update `displayNumber` values if step labels are shown
 *
 * ─── RULES ──────────────────────────────────────────────────────────────────
 *
 *   - Maximum recommended steps: 15 (users drop off after too many)
 *   - Step IDs must be unique positive integers
 *   - Step 99 (COMPLETION_STEP) is reserved — do not use for regular steps
 *   - ALWAYS add new fields to BOTH the Lead model AND the Zod schema,
 *     otherwise the API will silently strip the data
 *   - ALWAYS add i18n keys in BOTH pt-BR.json AND en.json
 *   - Conditional steps (like dev/design) count as ONE visible step
 *     because only one shows per user
 *
 * ═══════════════════════════════════════════════════════════════════════════════
 */

export interface StepDefinition {
  /** Unique step ID. Must be a positive integer. */
  id: number;

  /** Name of the React component that renders this step (for reference). */
  component: string;

  /** Whether to show the "STEP X" label above the title. */
  showStepNumber: boolean;

  /** The number shown in "STEP X" label (can differ from id for conditional steps). */
  displayNumber?: number;

  /** All fields collected in this step. */
  fields: string[];

  /** Fields that MUST be filled to proceed. Validation is enforced in the component. */
  requiredFields: string[];

  /**
   * Condition to show this step. If not met, step is skipped via getNextStep/getPrevStep.
   * Example: { field: 'intent', values: ['dev'] } — only show if user chose "dev".
   */
  condition?: {
    field: string;
    values: (string | boolean)[];
  };

  /**
   * If set, at least one of these fields must be non-empty to proceed.
   * Used for steps like "social links" where any single one is enough.
   */
  requireAtLeastOneOf?: string[];
}

/**
 * Total steps shown in the progress bar.
 * This should be the maximum number of steps ANY user will see.
 * Conditional steps that are mutually exclusive count as ONE.
 */
export const TOTAL_VISIBLE_STEPS = 10;

/**
 * The marker step ID for "onboarding complete". Do not use for regular steps.
 */
export const COMPLETION_STEP = 99;

/**
 * ─── STEP DEFINITIONS ───────────────────────────────────────────────────────
 *
 * Current flow:
 *
 *   1 → Name
 *   2 → Contact (email + phone)
 *   3 → Context (how heard, event, referred by member)
 *   4 → Social links (discord, twitter, telegram, instagram) — at least 1 required
 *   5 → Intent (use / design / dev / other)
 *   6 → Crypto experience level + country/state
 *   7 → Dev details (conditional: intent === 'dev')
 *   8 → Design details (conditional: intent === 'design')
 *   9 → Occupation (student vs professional)
 *  10 → Job qualification (accept proposals?)
 *  11 → Extended info (conditional: acceptJobProposals === true)
 *  99 → ✅ Complete — redirects to /welcome
 */
export const STEPS: StepDefinition[] = [
  {
    id: 1,
    component: "StepName",
    showStepNumber: true,
    displayNumber: 1,
    fields: ["name", "consentLgpd"],
    requiredFields: ["name", "consentLgpd"],
  },
  {
    id: 2,
    component: "StepContact",
    showStepNumber: true,
    displayNumber: 2,
    fields: ["email", "phone"],
    requiredFields: ["email", "phone"],
  },
  {
    id: 3,
    component: "StepContext",
    showStepNumber: true,
    displayNumber: 3,
    fields: ["howHeard", "event", "onboardedByMember"],
    requiredFields: [],
  },
  {
    id: 4,
    component: "StepSocials",
    showStepNumber: true,
    displayNumber: 4,
    fields: ["discord", "twitter", "telegram", "instagram"],
    requiredFields: [],
    requireAtLeastOneOf: ["discord", "twitter", "telegram", "instagram"],
  },
  {
    id: 5,
    component: "StepIntent",
    showStepNumber: true,
    displayNumber: 5,
    fields: ["intent"],
    requiredFields: ["intent"],
  },
  {
    id: 6,
    component: "StepCryptoExp",
    showStepNumber: true,
    displayNumber: 6,
    fields: ["cryptoExperience", "country"],
    requiredFields: ["cryptoExperience"],
  },
  {
    id: 7,
    component: "StepDev",
    showStepNumber: false,
    fields: ["devLanguages", "devEvmExperience", "github"],
    requiredFields: [],
    condition: { field: "intent", values: ["dev"] },
  },
  {
    id: 8,
    component: "StepDesign",
    showStepNumber: false,
    fields: ["designCompanyType"],
    requiredFields: [],
    condition: { field: "intent", values: ["design"] },
  },
  {
    id: 9,
    component: "StepOccupation",
    showStepNumber: false,
    fields: ["isStudent", "university", "course", "profession", "company", "jobTitle"],
    requiredFields: [],
  },
  {
    id: 10,
    component: "StepQualify",
    showStepNumber: false,
    fields: ["acceptJobProposals"],
    requiredFields: [],
  },
  {
    id: 11,
    component: "StepExtended",
    showStepNumber: false,
    fields: [
      "linkedin",
      "portfolio",
      "salaryExpectation",
      "workLanguage",
      "availability",
      "yearsExperience",
    ],
    requiredFields: [],
    condition: { field: "acceptJobProposals", values: [true] },
  },
];

/**
 * Given the current step and form data, returns the next step ID.
 *
 * Edit this function when you add, remove, or reorder steps.
 * The logic handles conditional steps (dev/design) and the extended step.
 */
export function getNextStep(
  currentStep: number,
  formData: Record<string, unknown>
): number {
  // After crypto experience: branch by intent
  if (currentStep === 6) {
    if (formData.intent === "dev") return 7;
    if (formData.intent === "design") return 8;
    return 9; // use / other → skip to occupation
  }
  // Dev and Design steps both go to occupation
  if (currentStep === 7 || currentStep === 8) return 9;
  // Occupation → qualification
  if (currentStep === 9) return 10;
  // Qualification: if accepts proposals → extended, else → done
  if (currentStep === 10) {
    if (formData.acceptJobProposals) return 11;
    return COMPLETION_STEP;
  }
  // Extended → done
  if (currentStep === 11) return COMPLETION_STEP;
  // Default: next sequential step
  return currentStep + 1;
}

/**
 * Given the current step and form data, returns the previous step ID.
 *
 * Edit this function when you add, remove, or reorder steps.
 */
export function getPrevStep(
  currentStep: number,
  formData: Record<string, unknown>
): number {
  // Dev/Design → back to crypto experience
  if (currentStep === 7 || currentStep === 8) return 6;
  // Occupation → back to dev/design/crypto based on intent
  if (currentStep === 9) {
    if (formData.intent === "dev") return 7;
    if (formData.intent === "design") return 8;
    return 6;
  }
  // Qualification → occupation
  if (currentStep === 10) return 9;
  // Extended → qualification
  if (currentStep === 11) return 10;
  // Default: previous sequential step
  return currentStep - 1;
}

/**
 * Calculate the visual progress percentage for the progress bar.
 * Maps internal step IDs to a linear 1–TOTAL_VISIBLE_STEPS range.
 *
 * Update this when you change the step structure.
 */
export function getVisibleStep(step: number): number {
  if (step <= 6) return step;
  if (step <= 8) return 7; // dev OR design = visible step 7
  if (step === 9) return 8;
  if (step === 10) return 9;
  return 10; // step 11 or anything else
}

export function getProgress(step: number): number {
  return Math.round((getVisibleStep(step) / TOTAL_VISIBLE_STEPS) * 100);
}
