/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { HttpStatus } from '@nestjs/common';

import { ErrorCode, ErrorCodeDescription } from './ErrorCode';
import { AppStackSettingRole, Environment, Region, System } from '~common/enums';
import { Optional } from '~common/types';

export type CreateExceptionPayload<T> = {
  code: ErrorCodeDescription;
  statusCode: number;
  overrideMessage?: string;
  detail?: T;
};

export class ApiErrorException<TData> extends Error {
  public readonly code: number;
  public readonly statusCode: number;
  public readonly detail: Optional<TData>;

  private constructor(
    codeDescription: ErrorCodeDescription,
    statusCode: number,
    overrideMessage?: string,
    detail?: TData
  ) {
    super();

    this.name = codeDescription.name;
    this.code = codeDescription.code;
    this.statusCode = statusCode;
    this.detail = detail;
    this.message = overrideMessage || codeDescription.message;

    Error.captureStackTrace(this, this.constructor);
  }

  public static new<TData>(payload: CreateExceptionPayload<TData>): ApiErrorException<TData> {
    return new ApiErrorException(payload.code, payload.statusCode, payload.overrideMessage, payload.detail);
  }

  public static invalidParamException = <T extends Record<string, unknown>>(
    message: string,
    detail?: T
  ): ApiErrorException<T> =>
    ApiErrorException.new({
      code: ErrorCode.INVALID_PARAM_ERROR,
      statusCode: HttpStatus.BAD_REQUEST,
      overrideMessage: message,
      detail
    });

  public static notFoundException = <T extends Record<string, unknown>>(
    message: string,
    detail?: T
  ): ApiErrorException<T> =>
    ApiErrorException.new({
      code: ErrorCode.ENTITY_NOT_FOUND_ERROR,
      statusCode: HttpStatus.NOT_FOUND,
      overrideMessage: message,
      detail
    });

  public static forbiddenException = <T extends Record<string, unknown>>(
    message: string,
    detail?: T
  ): ApiErrorException<T> =>
    ApiErrorException.new({
      code: ErrorCode.FORBIDDEN_ERROR,
      statusCode: HttpStatus.FORBIDDEN,
      overrideMessage: message,
      detail
    });

  public static badRequestException = <T extends Record<string, unknown>>(
    message: string,
    detail?: T
  ): ApiErrorException<T> =>
    ApiErrorException.new({
      code: ErrorCode.BAD_REQUEST_ERROR,
      statusCode: HttpStatus.BAD_REQUEST,
      overrideMessage: message,
      detail
    });

  public static s3ResourceNotFoundException = (s3ResourceId: number): ApiErrorException<{ s3ResourceId: number }> =>
    ApiErrorException.notFoundException(`S3 resource not found.`, {
      s3ResourceId
    });

  public static userNotFoundException = (userId: number): ApiErrorException<{ userId: number }> =>
    ApiErrorException.notFoundException(`User not found.`, {
      userId
    });

  public static planNotFoundException = (planId: number): ApiErrorException<{ planId: number }> =>
    ApiErrorException.notFoundException(`Plan not found.`, {
      planId
    });

  public static featureNotFoundException = (featureId: number): ApiErrorException<{ featureId: number }> =>
    ApiErrorException.notFoundException(`Feature not found.`, {
      featureId
    });

  public static featureSourceAlreadyHavePlanRestrcitionException = (
    featureSourceId: number,
    sourceId: number
  ): ApiErrorException<{ featureSourceId: number; sourceId: number }> =>
    ApiErrorException.notFoundException(`Source is already exist in plan feature source restriction.`, {
      featureSourceId,
      sourceId
    });

  public static featureSourceAlreadyHavePlanRestrcitionWithPlansException = (
    sourceName: string,
    planNames: string[]
  ): ApiErrorException<{ sourceName: string; planNames: string[] }> =>
    ApiErrorException.notFoundException(
      `Source [${sourceName}] has been used by the plan restriction of the plans [${planNames}]`,
      {
        sourceName,
        planNames
      }
    );

  public static featureHasChildFeaturesException = (
    featureId: number,
    childFeatureIds: number[]
  ): ApiErrorException<{ featureId: number; childFeatureIds: number[] }> =>
    ApiErrorException.badRequestException(
      `Could not delete parent feature, please remove child features or detach them from this feature.`,
      {
        featureId,
        childFeatureIds
      }
    );

  public static featureIsUsedInSubscriptionException = (featureId: number): ApiErrorException<{ featureId: number }> =>
    ApiErrorException.badRequestException(`Feature is being used in another Subscription.`, {
      featureId
    });

  public static sourcesNotFoundException = (
    sourceIds: number[],
    featureId?: number
  ): ApiErrorException<{ featureId?: number; sourceIds: number[] }> =>
    ApiErrorException.notFoundException(`Sources not found.`, {
      sourceIds,
      featureId
    });

  public static navigationItemNotFoundException = (
    plNavigationItemId: number
  ): ApiErrorException<{ plNavigationItemId: number }> =>
    ApiErrorException.notFoundException(`Navigation item not found.`, {
      plNavigationItemId
    });

  public static navigationItemDuplicateException = (name: string): ApiErrorException<{ name: string }> =>
    ApiErrorException.notFoundException(`Navigation item is already exist.`, {
      name
    });

  public static sourcesDuplicateException = (
    duplicateSourceIds: number[]
  ): ApiErrorException<{ duplicateSourceIds: number[] }> =>
    ApiErrorException.badRequestException(`Duplicate source detected`, {
      duplicateSourceIds
    });

  public static plansNotFoundException = (planIds: number[]): ApiErrorException<{ planIds: number[] }> =>
    ApiErrorException.notFoundException(`Plans not found.`, {
      planIds
    });

  public static featuresNotFoundException = (featureIds: number[]): ApiErrorException<{ featureIds: number[] }> =>
    ApiErrorException.notFoundException(`Features not found.`, {
      featureIds
    });

  public static appStackSettingRoleNotFoundException = (
    role: AppStackSettingRole
  ): ApiErrorException<{ role: AppStackSettingRole }> =>
    ApiErrorException.notFoundException(`AppStack setting role not found.`, {
      role
    });

  public static appStackSettingNotFoundException = (
    system: System,
    region: Region,
    env: Environment
  ): ApiErrorException<{ system: System; region: Region; env: Environment }> =>
    ApiErrorException.notFoundException(`AppStack setting not found.`, {
      system,
      region,
      env
    });

  public static segmentBusinessTypeNotFoundException = (
    plSegmentId: number,
    plBusinessTypeIds: number[]
  ): ApiErrorException<{ plSegmentId: number; plBusinessTypeIds: number[] }> =>
    ApiErrorException.notFoundException(`Segment associated with business types not found.`, {
      plSegmentId,
      plBusinessTypeIds
    });

  public static invalidIncludedPlanIdsException = (
    includedPlanIds: number[]
  ): ApiErrorException<{ includedPlanIds: number[] }> =>
    ApiErrorException.notFoundException(`Invalid included plan ids.`, {
      includedPlanIds
    });

  public static planHasCompanySubscriptionsException = (
    plPlanId: number,
    numberOfCompanySubscriptionPlans: number
  ): ApiErrorException<{ plPlanId: number; numberOfCompanySubscriptionPlans: number }> =>
    ApiErrorException.badRequestException(`Plan has registered company`, {
      plPlanId,
      numberOfCompanySubscriptionPlans
    });

  public static starterPlanDeletionException = (
    plPlanId: number,
    isStarter: boolean
  ): ApiErrorException<{ plPlanId: number; isStarter: boolean }> =>
    ApiErrorException.badRequestException(`Could not delete plan. This plan is starter`, {
      plPlanId,
      isStarter
    });

  public static sourceNotFoundException = (plSourceId: number): ApiErrorException<{ plSourceId: number }> =>
    ApiErrorException.notFoundException(`Source not found.`, {
      plSourceId
    });

  public static planMenuNotFoundException = (plPlanMenuId: number): ApiErrorException<{ plPlanMenuId: number }> =>
    ApiErrorException.notFoundException(`Plan Menu not found.`, {
      plPlanMenuId
    });

  public static navigationItemsNotFoundException = (
    plNavigationItemIds: number[]
  ): ApiErrorException<{ plNavigationItemIds: number[] }> =>
    ApiErrorException.notFoundException(`Navigation items not found.`, {
      plNavigationItemIds
    });

  public static unknownVariableCodeException = (variableCode: string): ApiErrorException<{ variableCode: string }> =>
    ApiErrorException.badRequestException(`Unknown variable code "${variableCode}".`, {
      variableCode
    });

  public static invalidTriggerThresholdException = <T extends Record<string, unknown>>(
    message: string,
    detail?: T
  ): ApiErrorException<T> => ApiErrorException.badRequestException(message, detail);

  public static invalidFeatureConfigException = <T extends Record<string, unknown>>(
    message: string,
    detail?: T
  ): ApiErrorException<T> => ApiErrorException.badRequestException(message, detail);

  public static invalidFeatureLimitsException = <T extends Record<string, unknown>>(
    message: string,
    detail?: T
  ): ApiErrorException<T> => ApiErrorException.badRequestException(message, detail);

  public static featureLimitTierNotAllowedException = (
    slug: string,
    variableCode: string,
    tier: number | null,
    allowedTiers: (number | null)[]
  ): ApiErrorException<{ slug: string; variableCode: string; tier: number | null; allowedTiers: (number | null)[] }> =>
    ApiErrorException.badRequestException(
      `Tier "${tier}" is not an authored tier for "${slug}.${variableCode}". Allowed: [${allowedTiers
        .map((authoredTier) => (authoredTier === null ? 'Unlimited' : authoredTier))
        .join(', ')}].`,
      { slug, variableCode, tier, allowedTiers }
    );
}
