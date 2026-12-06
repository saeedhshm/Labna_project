import {
  deepLinkNeedsCatalog,
  parseDeepLink,
} from '../src/navigation/deepLinks';

describe('Labna deep links', () => {
  test.each([
    ['labna-rn://product/milk-full', {
      kind: 'product',
      id: 'milk-full',
    }],
    ['labna-rn://category/milk', {
      kind: 'category',
      id: 'milk',
    }],
    ['labna-rn://favorites', { kind: 'favorites' }],
    ['labna-rn://recently-viewed', {
      kind: 'recentlyViewed',
    }],
    ['labna-rn://cart', { kind: 'cart' }],
    ['labna-rn://branches', { kind: 'branches' }],
    ['labna-rn://orders', { kind: 'orders' }],
    ['labna-rn://order/LBN-100', {
      kind: 'order',
      id: 'LBN-100',
    }],
  ])('parses %s', (url, expected) => {
    expect(parseDeepLink(url)).toEqual(expected);
  });

  test.each([
    'https://example.com/product/1',
    'labna://product/milk-full',
    'labna-rn://product',
    'labna-rn://product/one/two',
    'labna-rn://favorites/extra',
    'labna-rn://unknown',
    'not a url',
  ])('rejects unsupported URL %s', url => {
    expect(parseDeepLink(url)).toBeNull();
  });

  it('decodes identifiers and marks catalog routes', () => {
    const link = parseDeepLink(
      'labna-rn://product/milk%2Dfull',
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
