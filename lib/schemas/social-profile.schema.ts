import { z } from 'zod'

export const FamilySituationEnum = z.enum(['SINGLE', 'COUPLE', 'WITH_CHILDREN', 'OTHER', 'UNKNOWN'])
export const HousingTypeEnum = z.enum(['HOMELESS', 'SQUAT', 'SHELTER', 'TEMPORARY', 'STABLE', 'UNKNOWN'])
export const ResourcesTypeEnum = z.enum(['NONE', 'RSA', 'AAH', 'WORK', 'OTHER', 'UNKNOWN'])
export const HealthStatusEnum = z.enum(['GOOD', 'FRAGILE', 'CHRONIC_ILLNESS', 'MENTAL_HEALTH', 'UNKNOWN'])

export const UpsertSocialProfileSchema = z.object({
  family_situation: FamilySituationEnum.optional().default('UNKNOWN'),
  housing_type: HousingTypeEnum.optional().default('UNKNOWN'),
  resources_type: ResourcesTypeEnum.optional().default('UNKNOWN'),
  health_status: HealthStatusEnum.optional().default('UNKNOWN'),
})

export type UpsertSocialProfileInput = z.infer<typeof UpsertSocialProfileSchema>
