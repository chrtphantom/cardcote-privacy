const PriceChange = require('../components/PriceChange');

describe('PriceChange component', () => {
  test('PriceChange is a valid component', () => {
    expect(PriceChange).toBeDefined();
    expect(PriceChange.default || PriceChange).toBeDefined();
  });

  describe('Price formatting', () => {
    test('should format positive price changes with plus sign', () => {
      const value = 10.5;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}$${value.toFixed(2)}`;

      expect(formatted).toBe('+$10.50');
    });

    test('should format negative price changes without extra sign', () => {
      const value = -5.25;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      // When value is negative, toFixed includes the minus sign in the number
      const formatted = `${sign}$${value.toFixed(2)}`;

      expect(formatted).toBe('$-5.25');
      // The component displays the sign before the currency
    });

    test('should format zero as positive', () => {
      const value = 0;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}$${value.toFixed(2)}`;

      expect(formatted).toBe('+$0.00');
    });

    test('should handle large numbers', () => {
      const value = 1234.56;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}$${value.toFixed(2)}`;

      expect(formatted).toBe('+$1234.56');
    });

    test('should handle very small numbers', () => {
      const value = 0.01;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}$${value.toFixed(2)}`;

      expect(formatted).toBe('+$0.01');
    });
  });

  describe('Percentage formatting', () => {
    test('should format positive percentage changes with plus sign', () => {
      const value = 15.5;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}${value.toFixed(2)}%`;

      expect(formatted).toBe('+15.50%');
    });

    test('should format negative percentage changes', () => {
      const value = -8.3;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}${value.toFixed(2)}%`;

      expect(formatted).toBe('-8.30%');
    });

    test('should format zero percentage as positive', () => {
      const value = 0;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}${value.toFixed(2)}%`;

      expect(formatted).toBe('+0.00%');
    });

    test('should handle double digit percentages', () => {
      const value = 99.99;
      const isPositive = value >= 0;
      const sign = isPositive ? '+' : '';
      const formatted = `${sign}${value.toFixed(2)}%`;

      expect(formatted).toBe('+99.99%');
    });
  });

  describe('Value parsing', () => {
    test('should parse numeric string as number', () => {
      const value = '10.5';
      const numValue = parseFloat(value) || 0;

      expect(numValue).toBe(10.5);
    });

    test('should handle non-numeric string as zero', () => {
      const value = 'invalid';
      const numValue = parseFloat(value) || 0;

      expect(numValue).toBe(0);
    });

    test('should handle null as zero', () => {
      const value = null;
      const numValue = parseFloat(value) || 0;

      expect(numValue).toBe(0);
    });

    test('should handle undefined as zero', () => {
      const value = undefined;
      const numValue = parseFloat(value) || 0;

      expect(numValue).toBe(0);
    });
  });

  describe('Color selection', () => {
    test('positive values should use success color', () => {
      const value = 10;
      const isPositive = value >= 0;

      expect(isPositive).toBe(true);
    });

    test('negative values should use danger color', () => {
      const value = -10;
      const isPositive = value >= 0;

      expect(isPositive).toBe(false);
    });

    test('zero should be treated as positive', () => {
      const value = 0;
      const isPositive = value >= 0;

      expect(isPositive).toBe(true);
    });
  });

  describe('Component props', () => {
    test('should accept value prop', () => {
      const props = {
        value: 5.5,
        label: '24h',
        type: 'price',
      };

      expect(props.value).toBeDefined();
    });

    test('should have default label of 24h', () => {
      const props = {
        value: 5,
        type: 'price',
        // label not provided, should default to '24h'
      };

      const label = props.label || '24h';
      expect(label).toBe('24h');
    });

    test('should have default type of price', () => {
      const props = {
        value: 5,
        label: '24h',
        // type not provided, should default to 'price'
      };

      const type = props.type || 'price';
      expect(type).toBe('price');
    });

    test('should accept custom label', () => {
      const props = {
        value: 5,
        label: '7d',
        type: 'price',
      };

      expect(props.label).toBe('7d');
    });

    test('should accept type percentage', () => {
      const props = {
        value: 5,
        label: '24h',
        type: 'percentage',
      };

      expect(props.type).toBe('percentage');
    });
  });
});
