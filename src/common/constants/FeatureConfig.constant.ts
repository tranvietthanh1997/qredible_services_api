/*
 * Copyright (c) 2024, Qredible <support@qredible.com>
 * All rights reserved.
 */
import { VariableDataType } from '~common/enums';

/**
 * A code-defined variable a Feature can expose (QP-3876). The registry is the
 * single source of truth for "which variables exist" — admins cannot free-add
 * variables, they only wrap registered ones in Limiting Factors / Triggers.
 */
export interface FeatureVariableDefinition {
  code: string;
  title: string;
  /**
   * Default description template; `{featureTitle}` is replaced with the owning feature's
   * title when the registry is embedded on a feature response.
   */
  defaultDescription: string;
  dataType: VariableDataType;
  default: number | null;
  /** Default capacity tiers offered when wrapping this variable in a Limiting Factor (`null` = Unlimited). */
  defaultTiers?: (number | null)[];
  /** Live/derived value that cannot be authored (e.g. the merchant's current product count). */
  readOnly?: boolean;
}

/** Shape persisted at `pl_plan.metadata.feature_limits`: `{ <featureSlug>: { <variableCode>: number | null } }`. */
export type FeatureLimitsMap = Record<string, Record<string, number | null>>;

export class FeatureConfigConstant {
  /** Placeholder in `defaultDescription` resolved to the owning feature's title. */
  static readonly FEATURE_TITLE_PLACEHOLDER = '{featureTitle}';

  static readonly VARIABLE_REGISTRY: readonly FeatureVariableDefinition[] = [
    {
      code: 'productLimit',
      title: 'Product Limit',
      defaultDescription:
        'Max number of products a merchant can have on their {featureTitle} inventory under their current subscription. Consumed by the Product Limit Limiting Factor for paywall filtering.',
      dataType: VariableDataType.NUMBER,
      default: null,
      defaultTiers: [100, 250, 500, null]
    },
    {
      code: 'currentProductCount',
      title: 'Current Product Count',
      defaultDescription:
        'Live count of how many products the merchant currently has in {featureTitle}. Read-only system value; updated whenever products are added/removed.',
      dataType: VariableDataType.NUMBER,
      default: 0,
      readOnly: true
    },
    {
      code: 'maxScanCount',
      title: 'Weekly Scans',
      defaultDescription:
        'Max number of scans the user can conduct weekly per their subscription. Consumed by Weekly Scans Limiting Factor (hard cap) and the "scan ceiling nearing" Trigger (soft nudge).',
      dataType: VariableDataType.NUMBER,
      default: null,
      defaultTiers: [10, 50, 100, null]
    },
    {
      code: 'currentScanCount',
      title: 'Current Weekly Scan Count',
      defaultDescription:
        'Live count of scans the user has conducted this rolling week. Resets on the weekly window roll-over. Read-only system value.',
      dataType: VariableDataType.NUMBER,
      default: 0,
      readOnly: true
    }
  ];
}
