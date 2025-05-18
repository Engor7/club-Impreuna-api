export const REACTION_LIMITS = {
  premium: parseInt(process.env.REACTION_LIMITS_PREMIUM || '100', 10),
  nonPremium: parseInt(process.env.REACTION_LIMITS_NON_PREMIUM || '100', 10),
};
