const { COLORS, SIZES, FONTS } = require('../constants/theme');

describe('Theme constants', () => {
  test('COLORS has all required colors', () => {
    expect(COLORS.background).toBeDefined();
    expect(COLORS.card).toBeDefined();
    expect(COLORS.accent).toBeDefined();
    expect(COLORS.success).toBeDefined();
    expect(COLORS.danger).toBeDefined();
    expect(COLORS.white).toBeDefined();
    expect(COLORS.gray).toBeDefined();
  });

  test('COLORS values are valid hex colors', () => {
    const hexRegex = /^#[0-9A-Fa-f]{6}$/;
    Object.values(COLORS).forEach((color) => {
      expect(color).toMatch(hexRegex);
    });
  });

  test('SIZES has expected keys', () => {
    expect(SIZES.xs).toBeDefined();
    expect(SIZES.sm).toBeDefined();
    expect(SIZES.md).toBeDefined();
    expect(SIZES.lg).toBeDefined();
    expect(SIZES.xl).toBeDefined();
    expect(SIZES.radius).toBeDefined();
  });

  test('FONTS has expected sizes', () => {
    expect(FONTS.small).toBeLessThan(FONTS.body);
    expect(FONTS.body).toBeLessThan(FONTS.title);
    expect(FONTS.title).toBeLessThan(FONTS.heading);
  });
});
