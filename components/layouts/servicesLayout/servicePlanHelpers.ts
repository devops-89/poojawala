import { normalizePoojaText } from '@/utils/helpers';

export interface ServicePlanOption {
  key: string;
  label: string;
  subtitle?: string;
  badge?: string;
  price: number;
  tokenAmount?: number;
  durationText?: string;
  features: string[];
}

const PLAN_KEY_LABEL_MAP: Record<string, string> = {
  kalashSthapana: 'Kalash Sthapana',
  durgaSaptashatiPath: 'Durga Saptashati Path',
  decorativeKalash: 'Decorative Kalash',
  specialNaivedyam: 'Special Naivedyam',
  additionalMantraChanting: 'Additional Mantra Chanting',
  fruits: 'Fruits',
  flowers: 'Flowers',
  prasad: 'Prasad',
  havan: 'Havan',
  aarti: 'Aarti',
  durgaPuja: 'Durga Pooja',
  abhishekam: 'Abhishekam',
  pujaSamagri: 'Pooja Samagri',
  durationMinutes: 'Duration',
  numberOfPurohits: 'Number of Purohits',
};

export const formatPlanKeyName = (key: string): string => {
  if (!key) return '';
  if (PLAN_KEY_LABEL_MAP[key]) return PLAN_KEY_LABEL_MAP[key];
  if (key.includes(' ')) return key;
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/^./, (str) => str.toUpperCase())
    .trim();
};

export const getDynamicPlanFeatures = (
  plan: any,
  planKey?: string,
  serviceFeatures?: any[],
): string[] => {
  if (!plan || typeof plan !== 'object') return [];

  const rawFeatures =
    plan.features ||
    (planKey && Array.isArray(serviceFeatures)
      ? serviceFeatures.filter((sf: any) => sf?.plan === planKey.toUpperCase())
      : null);

  if (Array.isArray(rawFeatures)) {
    return rawFeatures
      .filter(
        (f: any) =>
          f &&
          f.isActive !== false &&
          f.type !== 'PRICE' &&
          !f.key?.toLowerCase().includes('duration') &&
          !f.title?.toLowerCase().includes('duration') &&
          !f.name?.toLowerCase().includes('duration'),
      )
      .map((f: any) => {
        if (typeof f === 'string') return normalizePoojaText(formatPlanKeyName(f));
        const title = f.title || f.name || f.key || '';
        return normalizePoojaText(formatPlanKeyName(title));
      })
      .filter(Boolean);
  }

  const targetObj =
    plan.features && typeof plan.features === 'object' ? plan.features : plan;

  const result: string[] = [];
  Object.entries(targetObj).forEach(([key, val]) => {
    const lowerKey = key.toLowerCase();
    if (
      lowerKey === 'price' ||
      lowerKey === 'tokenamount' ||
      lowerKey.includes('payout') ||
      lowerKey === 'features' ||
      lowerKey.includes('duration')
    ) {
      return;
    }

    const valStr = String(val).trim();
    if (valStr === 'false' || val === false) return;
    if (valStr === 'true' || val === true) {
      result.push(normalizePoojaText(formatPlanKeyName(key)));
    }
  });

  return result;
};

const formatDurationText = (minutesVal: any): string | undefined => {
  const mins = Number(minutesVal);
  if (isNaN(mins) || mins <= 0) return undefined;
  const hrs = Math.floor(mins / 60);
  const rem = mins % 60;
  if (hrs > 0 && rem > 0) return `${hrs} hr ${rem} mins`;
  if (hrs > 0) return `${hrs} hour${hrs > 1 ? 's' : ''}`;
  return `${rem} mins`;
};

export const extractServicePlanOptions = (service: any): ServicePlanOption[] => {
  if (!service) return [];

  const isOnlineService = Boolean(service?.isOnline && !service?.isOffline);
  const plans = service?.plans;
  const serviceFeatures = service?.serviceFeatures;

  if (Array.isArray(plans) && plans.length > 0) {
    return plans.map((plan: any, idx: number) => {
      const key = String(
        plan.key || plan.plan || plan.name || `plan-${idx}`,
      ).toLowerCase();
      const label =
        plan.label ||
        plan.name ||
        (key.includes('standard')
          ? 'Standard'
          : key.includes('basic')
            ? 'Basic'
            : `Plan ${idx + 1}`);
      return {
        key,
        label,
        subtitle: plan.description || plan.subtitle,
        badge:
          plan.badge || (key.includes('standard') ? 'Most Popular' : undefined),
        price: Number(plan.price ?? service?.minPrice ?? 0),
        tokenAmount: plan.tokenAmount ? Number(plan.tokenAmount) : undefined,
        durationText: formatDurationText(
          plan.durationMinutes ?? service?.durationMinutes,
        ),
        features: getDynamicPlanFeatures(plan, key, serviceFeatures),
      };
    });
  }

  const basicPlan = plans?.basic || null;
  const standardPlan =
    !isOnlineService &&
    plans?.standard &&
    Number(plans?.standard?.price || 0) > 0
      ? plans.standard
      : null;

  const options: ServicePlanOption[] = [];

  if (basicPlan) {
    const isSingle = isOnlineService || !standardPlan;
    options.push({
      key: 'basic',
      label: isSingle
        ? isOnlineService
          ? 'Online Pooja Package'
          : 'Pooja Package'
        : 'Basic',
      subtitle: isSingle
        ? 'Complete Vedic ritual inclusions'
        : 'Essential Vedic ceremony with verified Purohit',
      price: Number(basicPlan.price || service?.minPrice || 0),
      tokenAmount: basicPlan.tokenAmount
        ? Number(basicPlan.tokenAmount)
        : undefined,
      durationText: formatDurationText(
        basicPlan.durationMinutes ?? service?.durationMinutes,
      ),
      features: getDynamicPlanFeatures(basicPlan, 'basic', serviceFeatures),
    });
  }

  if (standardPlan) {
    options.push({
      key: 'standard',
      label: 'Standard',
      subtitle: 'Comprehensive Vedic ritual with enhanced inclusions',
      badge: 'Most Popular',
      price: Number(standardPlan.price || 0),
      tokenAmount: standardPlan.tokenAmount
        ? Number(standardPlan.tokenAmount)
        : undefined,
      durationText: formatDurationText(
        standardPlan.durationMinutes ?? service?.durationMinutes,
      ),
      features: getDynamicPlanFeatures(standardPlan, 'standard', serviceFeatures),
    });
  }

  if (options.length === 0) {
    options.push({
      key: 'basic',
      label: isOnlineService ? 'Online Pooja Package' : 'Pooja Package',
      subtitle: 'Verified Vedic Pandit & sacred sankalp ceremony',
      price: Number(service?.minPrice || service?.price || 0),
      durationText: formatDurationText(service?.durationMinutes),
      features: [
        'Verified Vedic Purohit / Acharya',
        'Personalized Sankalp with Family Names & Gotra',
        'Authentic Vedic Mantras & Ritual Guidance',
      ],
    });
  }

  return options;
};
