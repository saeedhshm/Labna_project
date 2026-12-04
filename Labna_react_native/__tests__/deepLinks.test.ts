import {
  deepLinkNeedsCatalog,
  parseDeepLink,
} from '../src/navigation/deepLinks';

describe('Labna deep links', () => {
  test.each([
    ['labna://product/milk-full', {
      kind: 'product',
      id: 'milk-full',
    }],
    ['labna://category/milk', {
      kind: 'category',
      id: 'milk',
    }],
    ['labna://favorites', { kind: 'favorites' }],
    ['labna://recently-viewed', {
      kind: 'recentlyViewed',
    }],
    ['labna://cart', { kind: 'cart' }],
    ['labna://branches', { kind: 'branches' }],
    ['labna://orders', { kind: 'orders' }],
    ['labna://order/LBN-100', {
      kind: 'order',
      id: 'LBN-100',
    }],
  ])('parses %s', (url, expected) => {
    expect(parseDeepLink(url)).toEqual(expected);
  });

  test.each([
    'https://example.com/product/1',
    'labna://product',
    'labna://product/one/two',
    'labna://favorites/extra',
    'labna://unknown',
    'not a url',
  ])('rejects unsupported URL %s', url => {
    expect(parseDeepLink(url)).toBeNull();
  });

  it('decodes identifiers and marks catalog routes', () => {
    const link = parseDeepLink(
      'labna://product/milk%2Dfull',
    );

    expect(link).toEqual({
      kind: 'product',
      id: 'milk-full',
    });
    expect(link && deepLinkNeedsCatalog(link)).toBe(true);
    expect(
      deepLinkNeedsCatalog({ kind: 'cart' }),
    ).toBe(false);
  });
});
