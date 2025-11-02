import { FormValues, QuoteResult, PriceAdjustment, PriceBreakdown } from '../types';

const BASE_PRICE = 50000; // LKR 50,000 base annual premium

export function calculateQuote(values: FormValues): QuoteResult {
  const adjustments: PriceAdjustment[] = [];
  let totalPrice = BASE_PRICE;

  const age = values.dateOfBirth
    ? new Date().getFullYear() - new Date(values.dateOfBirth).getFullYear()
    : 30;

  if (age < 25) {
    const youngDriverSurcharge = BASE_PRICE * 0.5; // 50% surcharge for young drivers
    adjustments.push({
      label: 'Young Driver Surcharge',
      amount: youngDriverSurcharge,
      reason: 'Driver under 25 years old',
    });
    totalPrice += youngDriverSurcharge;
  } else if (age > 65) {
    const seniorAdjustment = BASE_PRICE * 0.3; // 30% adjustment for seniors
    adjustments.push({
      label: 'Senior Driver Adjustment',
      amount: seniorAdjustment,
      reason: 'Driver over 65 years old',
    });
    totalPrice += seniorAdjustment;
  } else if (age >= 30 && age <= 50) {
    const matureDriverDiscount = BASE_PRICE * 0.1; // 10% discount for mature drivers
    adjustments.push({
      label: 'Mature Driver Discount',
      amount: -matureDriverDiscount,
      reason: 'Driver aged 30-50 (lower risk)',
    });
    totalPrice -= matureDriverDiscount;
  }

  const coverageType = values.coverageType || 'standard';
  const coverageMultipliers: Record<string, number> = {
    basic: 0.7,           // LKR 35,000 base
    standard: 1.0,        // LKR 50,000 base
    premium: 1.8,         // LKR 90,000 base
    comprehensive: 2.5,   // LKR 125,000 base
  };
  const coverageMultiplier = coverageMultipliers[coverageType] || 1.0;

  if (coverageMultiplier !== 1.0) {
    const coverageAdjustment = BASE_PRICE * (coverageMultiplier - 1.0);
    adjustments.push({
      label: `${coverageType.charAt(0).toUpperCase() + coverageType.slice(1)} Coverage`,
      amount: coverageAdjustment,
      reason: `Coverage type: ${coverageType}`,
    });
    totalPrice *= coverageMultiplier;
  }

  const coverageAmount = values.coverageAmount || 100000;
  if (coverageAmount > 5000000) {
    const highCoverageAdjustment = totalPrice * 0.25; // 25% for high coverage
    adjustments.push({
      label: 'High Coverage Adjustment',
      amount: highCoverageAdjustment,
      reason: 'Coverage amount exceeds LKR 5,000,000',
    });
    totalPrice += highCoverageAdjustment;
  } else if (coverageAmount > 2000000) {
    const mediumCoverageAdjustment = totalPrice * 0.15; // 15% for medium-high coverage
    adjustments.push({
      label: 'Enhanced Coverage Adjustment',
      amount: mediumCoverageAdjustment,
      reason: 'Coverage amount exceeds LKR 2,000,000',
    });
    totalPrice += mediumCoverageAdjustment;
  }

  if (values.numberOfVehicles && values.numberOfVehicles > 1) {
    const discountRate = Math.min(0.15, 0.05 * values.numberOfVehicles); // Up to 15% discount
    const multiVehicleDiscount = totalPrice * discountRate;
    adjustments.push({
      label: 'Multi-Vehicle Discount',
      amount: -multiVehicleDiscount,
      reason: `${values.numberOfVehicles} vehicles insured (${Math.round(discountRate * 100)}% discount)`,
    });
    totalPrice -= multiVehicleDiscount;
  }

  if (values.hasMultipleProperties) {
    const propertyDiscount = totalPrice * 0.08; // 8% discount for bundling
    adjustments.push({
      label: 'Multi-Property Bundle Discount',
      amount: -propertyDiscount,
      reason: 'Multiple properties insured',
    });
    totalPrice -= propertyDiscount;
  }

  const highRiskOccupations = ['firefighter', 'police_officer', 'military', 'pilot', 'construction_worker', 'welder', 'roofer', 'truck_driver', 'bus_driver', 'taxi_driver'];
  const mediumRiskOccupations = ['delivery_driver', 'taxi_driver', 'security_guard', 'mechanic', 'electrician', 'plumber', 'carpenter'];
  
  if (values.occupation && highRiskOccupations.includes(values.occupation)) {
    const highRiskSurcharge = totalPrice * 0.35; // 35% for high risk
    adjustments.push({
      label: 'High Risk Occupation',
      amount: highRiskSurcharge,
      reason: 'High risk occupation category',
    });
    totalPrice += highRiskSurcharge;
  } else if (values.occupation && mediumRiskOccupations.includes(values.occupation)) {
    const mediumRiskSurcharge = totalPrice * 0.15; // 15% for medium risk
    adjustments.push({
      label: 'Moderate Risk Occupation',
      amount: mediumRiskSurcharge,
      reason: 'Moderate risk occupation category',
    });
    totalPrice += mediumRiskSurcharge;
  } else if (values.occupation && ['doctor', 'engineer', 'teacher', 'accountant', 'nurse'].includes(values.occupation)) {
    const lowRiskDiscount = totalPrice * 0.05; // 5% discount for low risk professionals
    adjustments.push({
      label: 'Professional Discount',
      amount: -lowRiskDiscount,
      reason: 'Low risk professional occupation',
    });
    totalPrice -= lowRiskDiscount;
  }

  if (values.zipCode) {
    const zipRisk = calculateZipRisk(values.zipCode);
    if (zipRisk > 0.1) {
      const locationSurcharge = totalPrice * zipRisk;
      adjustments.push({
        label: 'Location Risk Adjustment',
        amount: locationSurcharge,
        reason: `High risk area (${values.zipCode})`,
      });
      totalPrice += locationSurcharge;
    } else if (zipRisk < -0.05) {
      const locationDiscount = Math.abs(totalPrice * zipRisk);
      adjustments.push({
        label: 'Location Discount',
        amount: -locationDiscount,
        reason: `Low risk area (${values.zipCode})`,
      });
      totalPrice -= locationDiscount;
    }
  }

  if (values.coverageStartDate && values.coverageEndDate) {
    const startDate = new Date(values.coverageStartDate);
    const endDate = new Date(values.coverageEndDate);
    const months = (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24 * 30);
    
    if (months < 12) {
      const proratedAdjustment = totalPrice * ((12 - months) / 12);
      adjustments.push({
        label: 'Prorated Coverage',
        amount: -proratedAdjustment,
        reason: `Coverage period: ${Math.round(months)} months`,
      });
      totalPrice -= proratedAdjustment;
    }
  }

  const breakdown: PriceBreakdown[] = [
    {
      category: 'Base Premium',
      amount: BASE_PRICE,
      percentage: (BASE_PRICE / totalPrice) * 100,
    },
    {
      category: 'Adjustments',
      amount: adjustments.reduce((sum, adj) => sum + adj.amount, 0),
      percentage: (adjustments.reduce((sum, adj) => sum + adj.amount, 0) / totalPrice) * 100,
    },
  ];

  return {
    basePrice: BASE_PRICE,
    adjustments,
    totalPrice: Math.round(totalPrice * 100) / 100,
    breakdown,
    calculatedAt: new Date(),
  };
}

function calculateZipRisk(zipCode: string): number {
  const hash = zipCode.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
  return ((hash % 200) - 100) / 1000;
}

