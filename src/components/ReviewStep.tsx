import React, { memo } from 'react';
import { FormValues, QuoteResult } from '../types';
import { format } from 'date-fns';

interface ReviewStepProps {
  values: FormValues;
  quote: QuoteResult | null;
  onEdit: (step: number) => void;
}

export const ReviewStep = memo(function ReviewStep({
  values,
  quote,
  onEdit,
}: ReviewStepProps) {
  const fieldLabels: Record<string, string> = {
    fullName: 'Full Name',
    dateOfBirth: 'Date of Birth',
    occupation: 'Occupation',
    coverageType: 'Coverage Type',
    coverageAmount: 'Coverage Amount',
    coverageStartDate: 'Coverage Start Date',
    coverageEndDate: 'Coverage End Date',
    zipCode: 'Zip Code',
    numberOfVehicles: 'Number of Vehicles',
    hasMultipleProperties: 'Multiple Properties',
  };

  const getOccupationLabel = (value: string): string => {
    const occupations: Record<string, string> = {
      doctor: 'Doctor',
      engineer: 'Engineer',
      teacher: 'Teacher',
      lawyer: 'Lawyer',
      accountant: 'Accountant',
      nurse: 'Nurse',
      architect: 'Architect',
      dentist: 'Dentist',
      pharmacist: 'Pharmacist',
      veterinarian: 'Veterinarian',
      surgeon: 'Surgeon',
      pilot: 'Pilot',
      police_officer: 'Police Officer',
      firefighter: 'Firefighter',
      military: 'Military Personnel',
      chef: 'Chef',
      electrician: 'Electrician',
      plumber: 'Plumber',
      carpenter: 'Carpenter',
      mechanic: 'Mechanic',
      driver: 'Driver',
      truck_driver: 'Truck Driver',
      bus_driver: 'Bus Driver',
      taxi_driver: 'Taxi Driver',
      delivery_driver: 'Delivery Driver',
      sales_representative: 'Sales Representative',
      marketing_manager: 'Marketing Manager',
      business_analyst: 'Business Analyst',
      software_developer: 'Software Developer',
      it_manager: 'IT Manager',
      data_scientist: 'Data Scientist',
      graphic_designer: 'Graphic Designer',
      web_designer: 'Web Designer',
      photographer: 'Photographer',
      journalist: 'Journalist',
      writer: 'Writer',
      editor: 'Editor',
      translator: 'Translator',
      consultant: 'Consultant',
      banker: 'Banker',
      financial_advisor: 'Financial Advisor',
      insurance_agent: 'Insurance Agent',
      real_estate_agent: 'Real Estate Agent',
      realtor: 'Realtor',
      property_manager: 'Property Manager',
      hotel_manager: 'Hotel Manager',
      restaurant_manager: 'Restaurant Manager',
      retail_manager: 'Retail Manager',
      hr_manager: 'HR Manager',
      administrator: 'Administrator',
      secretary: 'Secretary',
      receptionist: 'Receptionist',
      customer_service: 'Customer Service',
      cashier: 'Cashier',
      waiter: 'Waiter',
      bartender: 'Bartender',
      barista: 'Barista',
      cleaner: 'Cleaner',
      janitor: 'Janitor',
      security_guard: 'Security Guard',
      farmer: 'Farmer',
      fisherman: 'Fisherman',
      construction_worker: 'Construction Worker',
      welder: 'Welder',
      painter: 'Painter',
      roofer: 'Roofer',
      student: 'Student',
      unemployed: 'Unemployed',
      retired: 'Retired',
      homemaker: 'Homemaker',
    };
    return occupations[value] || value;
  };

  const formatValue = (key: string, value: any): string => {
    if (value === null || value === undefined || value === '') return 'Not provided';
    if (key.includes('Date') && value) {
      try {
        return format(new Date(value), 'MMM dd, yyyy');
      } catch {
        return value;
      }
    }
    if (key === 'coverageAmount') {
      return `LKR ${Number(value).toLocaleString()}`;
    }
    if (key === 'occupation') {
      return getOccupationLabel(String(value));
    }
    if (typeof value === 'boolean') {
      return value ? 'Yes' : 'No';
    }
    return String(value);
  };

  return (
    <div className="review-step">
      <h2 className="review-title">Review Your Information</h2>
      <div className="review-sections">
        <div className="review-section">
          <h3>Personal Information</h3>
          <div className="review-fields">
            {['fullName', 'dateOfBirth', 'occupation'].map((key) => (
              <div key={key} className="review-field">
                <span className="review-field-label">{fieldLabels[key]}</span>
                <span className="review-field-value">{formatValue(key, values[key])}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="review-edit-button"
            onClick={() => onEdit(0)}
          >
            Edit
          </button>
        </div>

        <div className="review-section">
          <h3>Coverage Details</h3>
          <div className="review-fields">
            {['coverageType', 'coverageAmount', 'coverageStartDate', 'coverageEndDate', 'zipCode'].map(
              (key) => (
                <div key={key} className="review-field">
                  <span className="review-field-label">{fieldLabels[key]}</span>
                  <span className="review-field-value">{formatValue(key, values[key])}</span>
                </div>
              )
            )}
          </div>
          <button
            type="button"
            className="review-edit-button"
            onClick={() => onEdit(1)}
          >
            Edit
          </button>
        </div>

        <div className="review-section">
          <h3>Additional Information</h3>
          <div className="review-fields">
            {['numberOfVehicles', 'hasMultipleProperties'].map((key) => (
              <div key={key} className="review-field">
                <span className="review-field-label">{fieldLabels[key]}</span>
                <span className="review-field-value">{formatValue(key, values[key])}</span>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="review-edit-button"
            onClick={() => onEdit(2)}
          >
            Edit
          </button>
        </div>
      </div>

      {quote && (
        <div className="review-quote-section">
          <h3>Final Quote</h3>
          <div className="review-quote-price">
            LKR {quote.totalPrice.toLocaleString()}
          </div>
          <button
            type="button"
            className="review-download-button"
            onClick={() => {
              const blob = new Blob(
                [
                  JSON.stringify(
                    {
                      values,
                      quote,
                      generatedAt: new Date().toISOString(),
                    },
                    null,
                    2
                  ),
                ],
                { type: 'application/json' }
              );
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `quote-${Date.now()}.json`;
              a.click();
              URL.revokeObjectURL(url);
            }}
          >
            Download Quote
          </button>
        </div>
      )}
    </div>
  );
});

