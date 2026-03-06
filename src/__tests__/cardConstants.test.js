const {
  RARITY_COLORS,
  RARITY_ICONS,
  COLOR_ICONS,
  COLOR_COLORS,
  CATEGORY_ICONS,
  SUPERTYPE_ICON_MAP,
  RARITY_ORDER,
  RARITY_ORDER_NO_PROMO,
  COLOR_ORDER,
  CATEGORY_ORDER,
  SET_ORDER,
  RARITY_SORT_ORDER,
  RIFTBOUND_CODES,
} = require('../constants/cardConstants');

describe('cardConstants', () => {
  describe('RARITY_COLORS', () => {
    test('RARITY_COLORS is defined', () => {
      expect(RARITY_COLORS).toBeDefined();
    });

    test('RARITY_COLORS has all expected rarities', () => {
      expect(RARITY_COLORS.Common).toBeDefined();
      expect(RARITY_COLORS.Uncommon).toBeDefined();
      expect(RARITY_COLORS.Rare).toBeDefined();
      expect(RARITY_COLORS.Epic).toBeDefined();
      expect(RARITY_COLORS.Showcase).toBeDefined();
      expect(RARITY_COLORS.Promo).toBeDefined();
    });

    test('RARITY_COLORS values are valid hex colors', () => {
      const hexRegex = /^#[0-9A-Fa-f]{6}$/;
      Object.values(RARITY_COLORS).forEach((color) => {
        expect(color).toMatch(hexRegex);
      });
    });

    test('RARITY_COLORS has correct color values', () => {
      expect(RARITY_COLORS.Common).toBe('#a8bac5');
      expect(RARITY_COLORS.Uncommon).toBe('#6dc74e');
      expect(RARITY_COLORS.Rare).toBe('#4dabf5');
      expect(RARITY_COLORS.Epic).toBe('#c77dff');
      expect(RARITY_COLORS.Showcase).toBe('#ffd700');
      expect(RARITY_COLORS.Promo).toBe('#f97316');
    });

    test('Promo uses orange color', () => {
      expect(RARITY_COLORS.Promo).toBe('#f97316');
    });
  });

  describe('RARITY_ICONS', () => {
    test('RARITY_ICONS is defined', () => {
      expect(RARITY_ICONS).toBeDefined();
    });

    test('RARITY_ICONS has all expected rarities', () => {
      expect(RARITY_ICONS.Common).toBeDefined();
      expect(RARITY_ICONS.Uncommon).toBeDefined();
      expect(RARITY_ICONS.Rare).toBeDefined();
      expect(RARITY_ICONS.Epic).toBeDefined();
      expect(RARITY_ICONS.Showcase).toBeDefined();
      expect(RARITY_ICONS.Promo).toBeDefined();
    });

    test('RARITY_ICONS contains valid URLs', () => {
      Object.values(RARITY_ICONS).forEach((url) => {
        expect(url).toMatch(/^https?:\/\/.+\.svg$/);
      });
    });

    test('Showcase uses overnumbered.svg', () => {
      expect(RARITY_ICONS.Showcase).toContain('overnumbered.svg');
    });

    test('Promo uses overnumbered.svg (not promo.svg)', () => {
      expect(RARITY_ICONS.Promo).toContain('overnumbered.svg');
      expect(RARITY_ICONS.Promo).not.toContain('promo.svg');
    });

    test('all icons come from static.dotgg.gg', () => {
      Object.values(RARITY_ICONS).forEach((url) => {
        expect(url).toContain('static.dotgg.gg');
      });
    });
  });

  describe('COLOR_ICONS', () => {
    test('COLOR_ICONS is defined', () => {
      expect(COLOR_ICONS).toBeDefined();
    });

    test('COLOR_ICONS has all expected colors', () => {
      expect(COLOR_ICONS.Fury).toBeDefined();
      expect(COLOR_ICONS.Body).toBeDefined();
      expect(COLOR_ICONS.Mind).toBeDefined();
      expect(COLOR_ICONS.Calm).toBeDefined();
      expect(COLOR_ICONS.Chaos).toBeDefined();
      expect(COLOR_ICONS.Order).toBeDefined();
      expect(COLOR_ICONS.Colorless).toBeDefined();
    });

    test('COLOR_ICONS contains valid WebP URLs', () => {
      Object.values(COLOR_ICONS).forEach((url) => {
        expect(url).toMatch(/^https?:\/\/.+\.webp$/);
      });
    });

    test('COLOR_ICONS all come from static.dotgg.gg', () => {
      Object.values(COLOR_ICONS).forEach((url) => {
        expect(url).toContain('static.dotgg.gg');
      });
    });
  });

  describe('COLOR_COLORS', () => {
    test('COLOR_COLORS is defined', () => {
      expect(COLOR_COLORS).toBeDefined();
    });

    test('COLOR_COLORS has all expected colors', () => {
      expect(COLOR_COLORS.Fury).toBeDefined();
      expect(COLOR_COLORS.Body).toBeDefined();
      expect(COLOR_COLORS.Mind).toBeDefined();
      expect(COLOR_COLORS.Calm).toBeDefined();
      expect(COLOR_COLORS.Chaos).toBeDefined();
      expect(COLOR_COLORS.Order).toBeDefined();
      expect(COLOR_COLORS.Colorless).toBeDefined();
    });

    test('COLOR_COLORS values are valid hex colors', () => {
      const hexRegex = /^#[0-9A-Fa-f]{6}$/;
      Object.values(COLOR_COLORS).forEach((color) => {
        expect(color).toMatch(hexRegex);
      });
    });
  });

  describe('RARITY_ORDER', () => {
    test('RARITY_ORDER is defined and is an array', () => {
      expect(Array.isArray(RARITY_ORDER)).toBe(true);
    });

    test('RARITY_ORDER has all six rarities in correct order', () => {
      expect(RARITY_ORDER).toEqual(['Common', 'Uncommon', 'Rare', 'Epic', 'Showcase', 'Promo']);
    });

    test('RARITY_ORDER starts with Common', () => {
      expect(RARITY_ORDER[0]).toBe('Common');
    });

    test('RARITY_ORDER ends with Promo', () => {
      expect(RARITY_ORDER[RARITY_ORDER.length - 1]).toBe('Promo');
    });

    test('Common is before Uncommon in RARITY_ORDER', () => {
      const commonIdx = RARITY_ORDER.indexOf('Common');
      const uncommonIdx = RARITY_ORDER.indexOf('Uncommon');
      expect(commonIdx).toBeLessThan(uncommonIdx);
    });

    test('Rare is before Epic in RARITY_ORDER', () => {
      const rareIdx = RARITY_ORDER.indexOf('Rare');
      const epicIdx = RARITY_ORDER.indexOf('Epic');
      expect(rareIdx).toBeLessThan(epicIdx);
    });
  });

  describe('RARITY_ORDER_NO_PROMO', () => {
    test('RARITY_ORDER_NO_PROMO is defined and is an array', () => {
      expect(Array.isArray(RARITY_ORDER_NO_PROMO)).toBe(true);
    });

    test('RARITY_ORDER_NO_PROMO has five rarities', () => {
      expect(RARITY_ORDER_NO_PROMO.length).toBe(5);
    });

    test('RARITY_ORDER_NO_PROMO does not include Promo', () => {
      expect(RARITY_ORDER_NO_PROMO).not.toContain('Promo');
    });

    test('RARITY_ORDER_NO_PROMO ends with Showcase', () => {
      expect(RARITY_ORDER_NO_PROMO[RARITY_ORDER_NO_PROMO.length - 1]).toBe('Showcase');
    });

    test('RARITY_ORDER_NO_PROMO includes Showcase', () => {
      expect(RARITY_ORDER_NO_PROMO).toContain('Showcase');
    });
  });

  describe('COLOR_ORDER', () => {
    test('COLOR_ORDER is defined and is an array', () => {
      expect(Array.isArray(COLOR_ORDER)).toBe(true);
    });

    test('COLOR_ORDER has all seven colors', () => {
      expect(COLOR_ORDER.length).toBe(7);
    });

    test('COLOR_ORDER has correct color order', () => {
      expect(COLOR_ORDER).toEqual(['Fury', 'Body', 'Mind', 'Calm', 'Chaos', 'Order', 'Colorless']);
    });

    test('Fury is first in COLOR_ORDER', () => {
      expect(COLOR_ORDER[0]).toBe('Fury');
    });

    test('Colorless is last in COLOR_ORDER', () => {
      expect(COLOR_ORDER[COLOR_ORDER.length - 1]).toBe('Colorless');
    });
  });

  describe('CATEGORY_ORDER', () => {
    test('CATEGORY_ORDER is defined and is an array', () => {
      expect(Array.isArray(CATEGORY_ORDER)).toBe(true);
    });

    test('CATEGORY_ORDER has three categories', () => {
      expect(CATEGORY_ORDER.length).toBe(3);
    });

    test('CATEGORY_ORDER has correct categories', () => {
      expect(CATEGORY_ORDER).toEqual(['Regular', 'Promo', 'Rune']);
    });
  });

  describe('SET_ORDER', () => {
    test('SET_ORDER is defined', () => {
      expect(SET_ORDER).toBeDefined();
    });

    test('SET_ORDER has expected sets', () => {
      expect(SET_ORDER.Spiritforged).toBeDefined();
      expect(SET_ORDER.Origins).toBeDefined();
    });

    test('SET_ORDER values are numbers', () => {
      Object.values(SET_ORDER).forEach((value) => {
        expect(typeof value).toBe('number');
      });
    });

    test('Spiritforged is first (0)', () => {
      expect(SET_ORDER.Spiritforged).toBe(0);
    });
  });

  describe('RARITY_SORT_ORDER', () => {
    test('RARITY_SORT_ORDER is defined', () => {
      expect(RARITY_SORT_ORDER).toBeDefined();
    });

    test('RARITY_SORT_ORDER has all rarities', () => {
      expect(RARITY_SORT_ORDER.Common).toBeDefined();
      expect(RARITY_SORT_ORDER.Uncommon).toBeDefined();
      expect(RARITY_SORT_ORDER.Rare).toBeDefined();
      expect(RARITY_SORT_ORDER.Epic).toBeDefined();
      expect(RARITY_SORT_ORDER.Showcase).toBeDefined();
      expect(RARITY_SORT_ORDER.Promo).toBeDefined();
    });

    test('RARITY_SORT_ORDER values are in correct order', () => {
      expect(RARITY_SORT_ORDER.Common).toBe(0);
      expect(RARITY_SORT_ORDER.Uncommon).toBe(1);
      expect(RARITY_SORT_ORDER.Rare).toBe(2);
      expect(RARITY_SORT_ORDER.Epic).toBe(3);
      expect(RARITY_SORT_ORDER.Showcase).toBe(4);
      expect(RARITY_SORT_ORDER.Promo).toBe(5);
    });

    test('RARITY_SORT_ORDER Common < Uncommon < Rare', () => {
      expect(RARITY_SORT_ORDER.Common).toBeLessThan(RARITY_SORT_ORDER.Uncommon);
      expect(RARITY_SORT_ORDER.Uncommon).toBeLessThan(RARITY_SORT_ORDER.Rare);
    });
  });

  describe('RIFTBOUND_CODES', () => {
    test('RIFTBOUND_CODES is defined', () => {
      expect(RIFTBOUND_CODES).toBeDefined();
    });

    test('RIFTBOUND_CODES has all expected codes', () => {
      expect(RIFTBOUND_CODES[':rb_might:']).toBeDefined();
      expect(RIFTBOUND_CODES[':rb_cost:']).toBeDefined();
      expect(RIFTBOUND_CODES[':rb_buff:']).toBeDefined();
      expect(RIFTBOUND_CODES[':rb_debuff:']).toBeDefined();
      expect(RIFTBOUND_CODES[':rb_shield:']).toBeDefined();
      expect(RIFTBOUND_CODES[':rb_health:']).toBeDefined();
    });

    test('RIFTBOUND_CODES values are strings (symbols)', () => {
      Object.values(RIFTBOUND_CODES).forEach((value) => {
        expect(typeof value).toBe('string');
      });
    });

    test('RIFTBOUND_CODES keys start with :rb_', () => {
      Object.keys(RIFTBOUND_CODES).forEach((key) => {
        expect(key).toMatch(/^:rb_/);
      });
    });
  });

  describe('CATEGORY_ICONS', () => {
    test('CATEGORY_ICONS is defined', () => {
      expect(CATEGORY_ICONS).toBeDefined();
    });

    test('CATEGORY_ICONS has expected categories', () => {
      expect(CATEGORY_ICONS.Regular).toBeDefined();
      expect(CATEGORY_ICONS.Promo).toBeDefined();
      expect(CATEGORY_ICONS.Rune).toBeDefined();
    });

    test('CATEGORY_ICONS values are valid SVG URLs', () => {
      Object.values(CATEGORY_ICONS).forEach((url) => {
        expect(url).toMatch(/^https?:\/\/.+\.svg$/);
      });
    });
  });

  describe('SUPERTYPE_ICON_MAP', () => {
    test('SUPERTYPE_ICON_MAP is defined', () => {
      expect(SUPERTYPE_ICON_MAP).toBeDefined();
    });

    test('SUPERTYPE_ICON_MAP has expected supertypes', () => {
      expect(SUPERTYPE_ICON_MAP.Champion).toBeDefined();
      expect(SUPERTYPE_ICON_MAP.Signature).toBeDefined();
      expect(SUPERTYPE_ICON_MAP.Basic).toBeDefined();
      expect(SUPERTYPE_ICON_MAP.Token).toBeDefined();
    });

    test('SUPERTYPE_ICON_MAP values are icon names', () => {
      expect(SUPERTYPE_ICON_MAP.Champion).toBe('champion');
      expect(SUPERTYPE_ICON_MAP.Signature).toBe('spell');
      expect(SUPERTYPE_ICON_MAP.Basic).toBe('rune');
      expect(SUPERTYPE_ICON_MAP.Token).toBe('token');
    });
  });
});
