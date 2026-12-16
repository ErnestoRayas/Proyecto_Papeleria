import { readList } from '../src/store/ShopContext';

test.each([
  ['almacenamiento vacío', null],
  ['JSON corrupto', '{malformed'],
  ['null', 'null'],
  ['un objeto', '{}'],
  ['una cadena', '"cart"'],
  ['un número', '42']
])('readList devuelve una lista vacía ante %s', (_label, stored) => {
  if (stored !== null) localStorage.setItem('cart', stored);
  expect(readList('cart', 'cart')).toEqual([]);
  expect(readList('cart', 'favorites')).toEqual([]);
});

test('readList conserva el primer registro válido de cada producto y su orden', () => {
  const first = { id: 'b', quantity: 2, note: 'conservar' };
  const last = { id: 'a', quantity: 999 };
  localStorage.setItem(
    'cart',
    JSON.stringify([
      { id: 'b', quantity: 0 },
      first,
      { id: 'b', quantity: 8 },
      { id: 'a', quantity: 1000 },
      last,
      { id: 'a', quantity: 1 }
    ])
  );
  expect(readList('cart', 'cart')).toEqual([first, last]);
});

test('readList descarta entradas y cantidades inválidas sin convertir sus tipos', () => {
  localStorage.setItem(
    'cart',
    JSON.stringify([
      null,
      false,
      'a',
      {},
      { id: 1, quantity: 1 },
      { id: 'a' },
      { id: 'a', quantity: '2' },
      { id: 'a', quantity: -1 },
      { id: 'a', quantity: 0 },
      { id: 'a', quantity: 1.5 },
      { id: 'a', quantity: 1000 },
      { id: 'a', quantity: 1 }
    ])
  );
  expect(readList('cart', 'cart')).toEqual([{ id: 'a', quantity: 1 }]);
});

test('readList trata cualquier cadena como identificador, sin confundir propiedades de objetos', () => {
  const items = ['', '__proto__', 'constructor', 'a', 'A'].map(id => ({ id, quantity: 1 }));
  localStorage.setItem('cart', JSON.stringify([...items, ...items]));
  expect(readList('cart', 'cart')).toEqual(items);
});

test('readList conserva favoritos únicos de tipo cadena en su orden original', () => {
  localStorage.setItem('favorites', JSON.stringify(['b', null, 'a', 'b', 1, '', '__proto__', 'a']));
  expect(readList('favorites', 'favorites')).toEqual(['b', 'a', '', '__proto__']);
});

test('readList tolera que el navegador bloquee el almacenamiento', () => {
  const storage = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('Storage unavailable');
  });
  try {
    expect(readList('cart', 'cart')).toEqual([]);
    expect(readList('favorites', 'favorites')).toEqual([]);
  } finally {
    storage.mockRestore();
  }
});
