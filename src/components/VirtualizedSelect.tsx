import React, { memo, useMemo, useState, useRef, useEffect } from 'react';

interface Option {
  value: string;
  label: string;
}

interface VirtualizedSelectProps {
  options: Option[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

const ITEM_HEIGHT = 40;
const VISIBLE_ITEMS = 8;

export const VirtualizedSelect = memo(function VirtualizedSelect({
  options,
  value,
  onChange,
  placeholder = 'Select an option',
  disabled = false,
}: VirtualizedSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  );

  const totalHeight = options.length * ITEM_HEIGHT;
  const visibleRange = useMemo(() => {
    const start = Math.floor(scrollTop / ITEM_HEIGHT);
    const end = Math.min(start + VISIBLE_ITEMS + 1, options.length);
    return { start, end };
  }, [scrollTop, options.length]);

  const visibleOptions = useMemo(
    () => options.slice(visibleRange.start, visibleRange.end),
    [options, visibleRange]
  );

  useEffect(() => {
    if (isOpen && listRef.current) {
      const selectedIndex = options.findIndex((opt) => opt.value === value);
      if (selectedIndex >= 0) {
        listRef.current.scrollTop = selectedIndex * ITEM_HEIGHT;
        setScrollTop(selectedIndex * ITEM_HEIGHT);
      }
    }
  }, [isOpen, value, options]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    setScrollTop(e.currentTarget.scrollTop);
  };

  const handleSelect = (optionValue: string) => {
    onChange(optionValue);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className="virtualized-select-container">
      <button
        type="button"
        className={`virtualized-select-trigger ${isOpen ? 'open' : ''}`}
        onClick={() => !disabled && setIsOpen(!isOpen)}
        disabled={disabled}
      >
        <span>{selectedOption ? selectedOption.label : placeholder}</span>
        <span className="arrow">▼</span>
      </button>
      {isOpen && (
        <div className="virtualized-select-dropdown">
          <div
            ref={listRef}
            className="virtualized-select-list"
            style={{ height: VISIBLE_ITEMS * ITEM_HEIGHT, overflow: 'auto' }}
            onScroll={handleScroll}
          >
            <div style={{ height: totalHeight, position: 'relative' }}>
              <div
                style={{
                  transform: `translateY(${visibleRange.start * ITEM_HEIGHT}px)`,
                }}
              >
                {visibleOptions.map((option) => (
                  <div
                    key={option.value}
                    className={`virtualized-select-option ${
                      option.value === value ? 'selected' : ''
                    }`}
                    style={{ height: ITEM_HEIGHT }}
                    onClick={() => handleSelect(option.value)}
                  >
                    {option.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

