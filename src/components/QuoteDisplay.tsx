import React, { memo, useState, useEffect, useRef } from 'react';
import { QuoteResult } from '../types';
import { format } from 'date-fns';

interface QuoteDisplayProps {
  quote: QuoteResult | null;
  isValidating?: boolean;
}

export const QuoteDisplay = memo(function QuoteDisplay({
  quote,
  isValidating = false,
}: QuoteDisplayProps) {
  const [showBreakdown, setShowBreakdown] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [animatedPrice, setAnimatedPrice] = useState<number>(0);
  const [priceChange, setPriceChange] = useState<'increase' | 'decrease' | null>(null);
  const [quoteHistory, setQuoteHistory] = useState<QuoteResult[]>([]);
  const previousPriceRef = useRef<number>(0);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Animated price counter effect
  useEffect(() => {
    if (!quote) return;

    const targetPrice = quote.totalPrice;
    const startPrice = animatedPrice || targetPrice;
    const difference = targetPrice - startPrice;
    
    // Skip animation if already at target or very close
    if (Math.abs(difference) < 0.01) {
      if (animatedPrice !== targetPrice) {
        setAnimatedPrice(targetPrice);
      }
      return;
    }

    const duration = 800; // 800ms animation
    const steps = 60;
    const increment = difference / steps;
    const stepDuration = duration / steps;

    // Track price change direction
    if (previousPriceRef.current > 0 && targetPrice !== previousPriceRef.current) {
      setPriceChange(targetPrice > previousPriceRef.current ? 'increase' : 'decrease');
      setTimeout(() => setPriceChange(null), 1000);
    }
    previousPriceRef.current = targetPrice;

    let currentStep = 0;
    const timer = setInterval(() => {
      currentStep++;
      const newPrice = startPrice + (increment * currentStep);
      setAnimatedPrice(newPrice);

      if (currentStep >= steps) {
        clearInterval(timer);
        setAnimatedPrice(targetPrice);
      }
    }, stepDuration);

    return () => clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [quote?.totalPrice]);

  // Store quote history for comparison
  useEffect(() => {
    if (!quote) return;

    setQuoteHistory((prev) => {
      const newHistory = [...prev, quote];
      // Keep only last 5 quotes
      if (newHistory.length > 5) {
        newHistory.shift();
      }
      return newHistory;
    });
  }, [quote]);

  // Close tooltip when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (tooltipRef.current && !tooltipRef.current.contains(event.target as Node)) {
        setShowTooltip(false);
      }
    };

    if (showTooltip) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showTooltip]);

  if (!quote) {
    return (
      <div className="quote-display">
        <div className="quote-placeholder">
          <div className="quote-placeholder-icon">💰</div>
          <h4>Your Quote</h4>
          <p>Complete the form to see your personalized insurance quote</p>
        </div>
      </div>
    );
  }

  const previousQuote = quoteHistory.length > 1 ? quoteHistory[quoteHistory.length - 2] : null;
  const priceComparison = previousQuote 
    ? quote.totalPrice - previousQuote.totalPrice 
    : 0;

  return (
    <div className="quote-display">
      <div className="quote-header">
        <h3>Your Quote</h3>
        {quote.calculatedAt && (
          <span className="quote-timestamp">
            {format(quote.calculatedAt, 'MMM dd, HH:mm:ss')}
          </span>
        )}
      </div>

      <div className="quote-price-container">
        <div className="quote-price">
          <div className="quote-price-label">Estimated Premium</div>
          <div 
            className={`quote-price-value ${isValidating ? 'validating' : ''} ${priceChange || ''}`}
          >
            <span className="currency">LKR</span>
            <span className="amount">{Math.round(animatedPrice).toLocaleString()}</span>
            <button
              type="button"
              className="info-tooltip-trigger"
              onClick={() => setShowTooltip(!showTooltip)}
              aria-label="Show price breakdown"
            >
              ℹ️
            </button>
          </div>
          {priceChange && (
            <div className={`price-change-indicator ${priceChange}`}>
              {priceChange === 'increase' ? '↗' : '↘'}
            </div>
          )}
        </div>

        {/* Price Breakdown Tooltip */}
        {showTooltip && (
          <div ref={tooltipRef} className="price-breakdown-tooltip">
            <div className="tooltip-header">
              <h4>Price Breakdown</h4>
              <button 
                type="button"
                className="tooltip-close"
                onClick={() => setShowTooltip(false)}
              >
                ✕
              </button>
            </div>
            <div className="tooltip-content">
              <div className="breakdown-item base">
                <span className="breakdown-label">Base Premium</span>
                <span className="breakdown-value">
                  LKR {quote.basePrice.toLocaleString()}
                </span>
              </div>
              
              {quote.adjustments.length > 0 && (
                <div className="breakdown-adjustments">
                  <div className="breakdown-section-title">Adjustments</div>
                  {quote.adjustments.map((adjustment, index) => (
                    <div key={index} className="breakdown-item">
                      <div className="breakdown-label">
                        {adjustment.label}
                        <span className="breakdown-reason">{adjustment.reason}</span>
                      </div>
                      <span className={`breakdown-value ${adjustment.amount >= 0 ? 'positive' : 'negative'}`}>
                        {adjustment.amount >= 0 ? '+' : ''}LKR {Math.abs(adjustment.amount).toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              <div className="breakdown-total">
                <span className="breakdown-label">Total Premium</span>
                <span className="breakdown-value">
                  LKR {quote.totalPrice.toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Historical Comparison */}
      {previousQuote && Math.abs(priceComparison) > 0.01 && (
        <div className="quote-comparison">
          <div className="comparison-label">Compared to previous quote:</div>
          <div className={`comparison-value ${priceComparison > 0 ? 'increase' : 'decrease'}`}>
            {priceComparison > 0 ? '+' : ''}LKR {Math.abs(priceComparison).toLocaleString()}
            <span className="comparison-percentage">
              ({priceComparison > 0 ? '+' : ''}{((priceComparison / previousQuote.totalPrice) * 100).toFixed(1)}%)
            </span>
          </div>
        </div>
      )}

      {/* Collapsible Breakdown */}
      <div className="quote-adjustments">
        <button
          type="button"
          className="quote-breakdown-toggle"
          onClick={() => setShowBreakdown(!showBreakdown)}
        >
          <span>{showBreakdown ? '▼' : '▶'} {showBreakdown ? 'Hide' : 'Show'} Details</span>
        </button>
        {showBreakdown && (
          <div className="quote-breakdown">
            <div className="quote-breakdown-summary">
              <h4>Quote Summary</h4>
              <p className="summary-text">
                Your premium is calculated based on {quote.adjustments.length + 1} factors
              </p>
            </div>
            <div className="quote-breakdown-item base-item">
              <span className="item-label">Base Price</span>
              <span className="item-value">LKR {quote.basePrice.toLocaleString()}</span>
            </div>
            {quote.adjustments.map((adjustment, index) => (
              <div key={index} className="quote-breakdown-item">
                <div className="item-info">
                  <span className="item-label">{adjustment.label}</span>
                  <span className="item-reason">{adjustment.reason}</span>
                </div>
                <span className={`item-value ${adjustment.amount >= 0 ? 'positive' : 'negative'}`}>
                  {adjustment.amount >= 0 ? '+' : ''}LKR {adjustment.amount.toLocaleString()}
                </span>
              </div>
            ))}
            <div className="quote-breakdown-item total-item">
              <span className="item-label">Total Premium</span>
              <span className="item-value">LKR {quote.totalPrice.toLocaleString()}</span>
            </div>
          </div>
        )}
      </div>

      {/* Quote History */}
      {quoteHistory.length > 1 && (
        <div className="quote-history">
          <div className="history-header">Recent Quotes</div>
          <div className="history-list">
            {quoteHistory.slice(-3).reverse().map((historicalQuote, index) => (
              <div 
                key={index} 
                className={`history-item ${index === 0 ? 'current' : ''}`}
              >
                <span className="history-time">
                  {format(historicalQuote.calculatedAt, 'HH:mm:ss')}
                </span>
                <span className="history-price">
                  LKR {historicalQuote.totalPrice.toLocaleString()}
                </span>
                {index === 0 && <span className="history-badge">Current</span>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
});

