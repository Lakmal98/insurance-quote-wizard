import { z } from 'zod';
import { FormValues } from '../types';

export const personalInfoSchema = z.object({
  fullName: z
    .string()
    .min(1, 'Full name is required')
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name must not exceed 100 characters')
    .refine(
      (val) => val.trim().split(/\s+/).length >= 2,
      'Full name must contain at least 2 words'
    )
    .refine(
      (val) => /^[a-zA-Z\s'-]+$/.test(val),
      'Full name can only contain letters, spaces, hyphens, and apostrophes'
    )
    .refine(
      (val) => val.trim().length > 0,
      'Full name cannot be empty'
    ),
  dateOfBirth: z
    .string()
    .min(1, 'Date of birth is required')
    .refine((val) => {
      if (!val) return false;
      const birthDate = new Date(val);
      if (isNaN(birthDate.getTime())) {
        return false;
      }
      return true;
    }, 'Please enter a valid date')
    .refine((val) => {
      const birthDate = new Date(val);
      const today = new Date();
      return birthDate <= today;
    }, 'Date of birth cannot be in the future')
    .refine((val) => {
      const birthDate = new Date(val);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      const monthDiff = today.getMonth() - birthDate.getMonth();
      const dayDiff = today.getDate() - birthDate.getDate();

      if (age > 18) return true;
      if (age === 18 && monthDiff > 0) return true;
      if (age === 18 && monthDiff === 0 && dayDiff >= 0) return true;
      return false;
    }, 'You must be at least 18 years old')
    .refine((val) => {
      const birthDate = new Date(val);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();
      return age <= 120;
    }, 'Please enter a valid date of birth'),
  occupation: z
    .string()
    .min(1, 'Occupation is required')
    .refine((val) => {
      const validOccupations = [
        'doctor', 'engineer', 'teacher', 'lawyer', 'accountant', 'nurse',
        'architect', 'dentist', 'pharmacist', 'veterinarian', 'surgeon',
        'pilot', 'police_officer', 'firefighter', 'military', 'chef',
        'electrician', 'plumber', 'carpenter', 'mechanic', 'driver',
        'truck_driver', 'bus_driver', 'taxi_driver', 'delivery_driver',
        'sales_representative', 'marketing_manager', 'business_analyst',
        'software_developer', 'it_manager', 'data_scientist', 'graphic_designer',
        'web_designer', 'photographer', 'journalist', 'writer', 'editor',
        'translator', 'consultant', 'banker', 'financial_advisor',
        'insurance_agent', 'real_estate_agent', 'realtor', 'property_manager',
        'hotel_manager', 'restaurant_manager', 'retail_manager', 'hr_manager',
        'administrator', 'secretary', 'receptionist', 'customer_service',
        'cashier', 'waiter', 'bartender', 'barista', 'cleaner', 'janitor',
        'security_guard', 'farmer', 'fisherman', 'construction_worker',
        'welder', 'painter', 'roofer', 'student', 'unemployed', 'retired',
        'homemaker'
      ];
      return validOccupations.includes(val);
    }, 'Please select a valid occupation'),
});

export const coverageDetailsSchema = z
  .object({
    coverageType: z
      .string()
      .min(1, 'Coverage type is required')
      .refine((val) => {
        const validTypes = ['basic', 'standard', 'premium', 'comprehensive'];
        return validTypes.includes(val);
      }, 'Please select a valid coverage type'),
    coverageAmount: z
      .number('Coverage amount must be a number')
      .positive('Coverage amount must be positive')
      .min(10000, 'Minimum coverage is LKR 10,000')
      .max(50000000, 'Maximum coverage is LKR 50,000,000')
      .refine((val) => Number.isInteger(val) || val % 1 === 0, {
        message: 'Coverage amount must be a whole number',
      }),
    coverageStartDate: z
      .string()
      .min(1, 'Coverage start date is required')
      .refine((val) => {
        if (!val) return false;
        const date = new Date(val);
        return !isNaN(date.getTime());
      }, 'Please enter a valid start date'),
    coverageEndDate: z.string().optional(),
    zipCode: z
      .string()
      .min(1, 'Zip code is required')
      .length(5, 'Zip code must be exactly 5 digits')
      .regex(/^\d+$/, 'Zip code must contain only numbers'),
  })
  .refine(
    (data) => {
      if (!data.coverageStartDate) return true;
      const startDate = new Date(data.coverageStartDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return startDate >= today;
    },
    {
      message: 'Start date cannot be in the past',
      path: ['coverageStartDate'],
    }
  )
  .refine(
    (data) => {
      if (!data.coverageStartDate || !data.coverageEndDate) return true;
      const startDate = new Date(data.coverageStartDate);
      const endDate = new Date(data.coverageEndDate);
      return endDate > startDate;
    },
    {
      message: 'End date must be after start date',
      path: ['coverageEndDate'],
    }
  )
  .refine(
    (data) => {
      if (!data.coverageStartDate || !data.coverageEndDate) return true;
      const startDate = new Date(data.coverageStartDate);
      const endDate = new Date(data.coverageEndDate);
      const daysDiff = Math.floor(
        (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysDiff <= 365 * 5; // Max 5 years
    },
    {
      message: 'Coverage period cannot exceed 5 years',
      path: ['coverageEndDate'],
    }
  )
  .superRefine((data, ctx) => {
    if (!data.coverageType || !data.coverageAmount) return;

    const minAmounts: Record<string, number> = {
      basic: 10000,
      standard: 50000,
      premium: 100000,
      comprehensive: 250000,
    };
    const minAmount = minAmounts[data.coverageType] || 10000;

    if (data.coverageAmount < minAmount) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: `Minimum coverage for ${data.coverageType} is LKR ${minAmount.toLocaleString()}`,
        path: ['coverageAmount'],
      });
    }
  });

export const additionalInfoSchema = z.object({
  numberOfVehicles: z
    .number('Number of vehicles must be a number')
    .int('Number of vehicles must be a whole number')
    .min(1, 'At least 1 vehicle is required')
    .max(10, 'Maximum 10 vehicles allowed')
    .optional(),
  hasMultipleProperties: z.boolean().optional(),
  highValueItems: z.array(z.string()).optional(),
});

export async function validateZipCode(zip: string): Promise<string | null> {
  // Return null if empty - required validation should be handled elsewhere
  if (!zip || zip.trim().length === 0) {
    return null;
  }

  // Check for non-numeric characters
  if (!/^\d+$/.test(zip)) {
    return 'Zip code must contain only numbers';
  }

  // Check length
  if (zip.length !== 5) {
    return 'Zip code must be exactly 5 digits';
  }

  // Check numeric range
  const numericZip = parseInt(zip, 10);
  if (numericZip < 10000 || numericZip > 99999) {
    return 'Zip code must be between 10000 and 99999';
  }

  return null;
}

export async function validateCoverageAvailability(
  startDate: string,
  coverageType: string
): Promise<string | null> {
  if (!startDate || !coverageType) {
    return null;
  }

  await new Promise((resolve) => setTimeout(resolve, 300));

  const selectedDate = new Date(startDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  selectedDate.setHours(0, 0, 0, 0);

  if (isNaN(selectedDate.getTime())) {
    return 'Please enter a valid start date';
  }

  const daysDiff = Math.floor(
    (selectedDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );

  if (daysDiff < 0) {
    return 'Start date cannot be in the past';
  }

  if (daysDiff > 365) {
    return 'Start date cannot be more than 1 year in advance';
  }

  if (daysDiff < 7 && coverageType === 'comprehensive') {
    return 'Comprehensive coverage requires at least 7 days advance notice';
  }

  return null;
}

export function crossFieldValidation(
  fieldName: string,
  value: any,
  allValues: FormValues
): string | null {
  // Coverage End Date validation
  if (fieldName === 'coverageEndDate' && value && allValues.coverageStartDate) {
    const startDate = new Date(allValues.coverageStartDate);
    const endDate = new Date(value);

    if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
      return 'Please enter valid dates';
    }

    if (endDate <= startDate) {
      return 'End date must be after start date';
    }

    const daysDiff = Math.floor(
      (endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff > 365 * 5) {
      return 'Coverage period cannot exceed 5 years';
    }

    if (daysDiff < 30) {
      return 'Coverage period must be at least 30 days';
    }
  }

  // Coverage Amount validation based on type
  if (fieldName === 'coverageAmount' && value && allValues.coverageType) {
    const minAmounts: Record<string, number> = {
      basic: 10000,
      standard: 50000,
      premium: 100000,
      comprehensive: 250000,
    };

    const minAmount = minAmounts[allValues.coverageType] || 10000;
    if (value < minAmount) {
      return `Minimum coverage for ${allValues.coverageType} is LKR ${minAmount.toLocaleString()}`;
    }

    if (typeof value !== 'number' || isNaN(value)) {
      return 'Coverage amount must be a valid number';
    }

    if (value <= 0) {
      return 'Coverage amount must be positive';
    }

    if (!Number.isInteger(value) && value % 1 !== 0) {
      return 'Coverage amount must be a whole number';
    }
  }

  // Number of Vehicles validation
  if (fieldName === 'numberOfVehicles') {
    if (value === null || value === undefined || value === '') {
      return null; // Optional field
    }

    if (typeof value !== 'number' || isNaN(value)) {
      return 'Number of vehicles must be a valid number';
    }

    if (value < 1) {
      return 'At least 1 vehicle is required';
    }

    if (value > 10) {
      return 'Maximum 10 vehicles allowed';
    }

    if (!Number.isInteger(value)) {
      return 'Number of vehicles must be a whole number';
    }
  }

  // Coverage Start Date validation
  if (fieldName === 'coverageStartDate' && value) {
    const startDate = new Date(value);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (isNaN(startDate.getTime())) {
      return 'Please enter a valid start date';
    }

    const daysDiff = Math.floor(
      (startDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDiff < 0) {
      return 'Start date cannot be in the past';
    }

    if (daysDiff > 365) {
      return 'Start date cannot be more than 1 year in advance';
    }
  }

  // Full Name validation
  if (fieldName === 'fullName' && value) {
    if (typeof value !== 'string') {
      return 'Full name must be text';
    }

    const trimmed = value.trim();
    if (trimmed.length < 2) {
      return 'Full name must be at least 2 characters';
    }

    if (trimmed.length > 100) {
      return 'Full name must not exceed 100 characters';
    }

    const wordCount = trimmed.split(/\s+/).length;
    if (wordCount < 2) {
      return 'Full name must contain at least 2 words';
    }

    if (!/^[a-zA-Z\s'-]+$/.test(trimmed)) {
      return 'Full name can only contain letters, spaces, hyphens, and apostrophes';
    }
  }

  // Date of Birth validation
  if (fieldName === 'dateOfBirth' && value) {
    const birthDate = new Date(value);
    if (isNaN(birthDate.getTime())) {
      return 'Please enter a valid date';
    }

    const today = new Date();
    if (birthDate > today) {
      return 'Date of birth cannot be in the future';
    }

    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();

    if (age < 18 || (age === 18 && (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)))) {
      return 'You must be at least 18 years old';
    }

    if (age > 120) {
      return 'Please enter a valid date of birth';
    }
  }

  // Zip Code format validation
  if (fieldName === 'zipCode' && value) {
    if (typeof value !== 'string') {
      return 'Zip code must be text';
    }

    if (value.length !== 5) {
      return 'Zip code must be exactly 5 digits';
    }

    if (!/^\d+$/.test(value)) {
      return 'Zip code must contain only numbers';
    }
  }

  return null;
}

