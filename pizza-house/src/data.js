export const IMG = {
  hero: '/images/hero-pizza.jpg',
  story: '/images/story-pizza.jpg',
  oven: '/images/about-oven.jpg',
  dough: '/images/about-dough.jpg',
  kitchen: '/images/about-kitchen.jpg',
}

export const OFFERS = [
  {
    title: 'Family Night',
    desc: 'Any 2 large pizzas + garlic bread',
    code: 'FAMILY25',
    tag: '25% off',
    img: '/images/offer-family-night.jpg',
    alt: 'Three freshly baked artisan pizzas shared on a wooden table',
  },
  {
    title: 'Lunch Slice',
    desc: 'Medium pizza + drink, 11am–3pm',
    code: 'LUNCH9',
    tag: '$9 combo',
    img: '/images/offer-lunch-slice.jpg',
    alt: 'Hot pizza on a wooden serving board with dipping sauces and a cold cola',
  },
  {
    title: 'First Order',
    desc: 'Welcome treat for new guests',
    code: 'HELLO10',
    tag: '10% off',
    img: '/images/offer-first-order.jpg',
    alt: 'Two wood-fired pizzas topped with melted mozzarella and fresh basil',
  },
]

export const REVIEWS = [
  {
    name: 'Ayesha K.',
    quote: 'The Margherita crust is unreal. Best pizza in town.',
    avatar: '/images/customer-ayesha.jpg',
  },
  {
    name: 'Hamza R.',
    quote: 'BBQ chicken arrived hot and the portions are generous.',
    avatar: '/images/customer-hamza.jpg',
  },
  {
    name: 'Sana M.',
    quote: 'Truffle mushroom is my weekly treat. Friendly staff too.',
    avatar: '/images/customer-sana.jpg',
  },
]

export const SIZES = { S: 1, M: 1.3, L: 1.6 }
export const SIZE_LABEL = { S: 'Small 8"', M: 'Medium 12"', L: 'Large 16"' }
export const CATS = ['Classic', 'Chicken', 'Cheese', 'Vegetarian']

const P = [
  ['Margherita', 'Classic', 9, '/images/margherita-pizza.jpg', 'San Marzano tomato, fior di latte, basil and olive oil.'],
  ['Pepperoni Feast', 'Classic', 11, '/images/pepperoni-pizza.jpg', 'Double pepperoni, mozzarella and a hot honey drizzle.'],
  ['Smoky BBQ Chicken', 'Chicken', 12, '/images/bbq-chicken-pizza.jpg', 'Grilled chicken, BBQ glaze, red onion and coriander.'],
  ['Buffalo Chicken', 'Chicken', 12, '/images/buffalo-chicken-pizza.jpg', 'Spiced chicken, buffalo sauce, mozzarella and ranch.'],
  ['Quattro Formaggi', 'Cheese', 13, '/images/quattro-formaggi-pizza.jpg', 'Mozzarella, gorgonzola, parmesan and fontina.'],
  ['Burrata Bianca', 'Cheese', 14, '/images/burrata-bianca-pizza.jpg', 'Garlic cream base, burrata, rocket and lemon zest.'],
  ['Garden Veggie', 'Vegetarian', 10, '/images/garden-veggie-pizza.jpg', 'Peppers, olives, mushrooms, sweet corn and red onion.'],
  ['Truffle Mushroom', 'Vegetarian', 14, '/images/truffle-mushroom-pizza.jpg', 'Wild mushrooms, truffle oil, thyme and mozzarella.'],
  ['Chicken Tikka', 'Chicken', 13, '/images/chicken-tikka-pizza.jpg', 'Tikka-marinated chicken, mint yogurt and green chilli.'],
  ['Four Cheese Melt', 'Cheese', 12, '/images/four-cheese-melt-pizza.jpg', 'Cheddar, mozzarella, provolone and a garlic crust.'],
  ['Paneer Masala', 'Vegetarian', 11, '/images/paneer-masala-pizza.jpg', 'Spiced paneer, capsicum, onion and tangy masala sauce.'],
  ['Pesto Primavera', 'Vegetarian', 12, '/images/pesto-primavera-pizza.jpg', 'Basil pesto, zucchini, cherry tomato and pine nuts.'],
]

export const PIZZAS = P.map(([name, cat, price, img, desc], n) => ({
  id: n + 1,
  name,
  cat,
  price,
  desc,
  img,
  rating: (4.5 + (n % 5) / 10).toFixed(1),
}))

export const STEPS = ['Placed', 'Preparing', 'In the oven', 'Out for delivery', 'Delivered']
export const ORDERS = [
  { id: 'PH-1042', date: '28 Nov 2026', items: 'Margherita, Garlic Bread', total: 21.5, status: 4, customer: 'Ayesha K.' },
  { id: 'PH-1051', date: '30 Nov 2026', items: 'Smoky BBQ Chicken ×2', total: 31.2, status: 3, customer: 'Hamza R.' },
  { id: 'PH-1057', date: '1 Dec 2026', items: 'Truffle Mushroom, Cola', total: 18.9, status: 2, customer: 'Sana M.' },
  { id: 'PH-1060', date: '2 Dec 2026', items: 'Quattro Formaggi (L)', total: 23.4, status: 1, customer: 'Bilal A.' },
  { id: 'PH-1063', date: '2 Dec 2026', items: 'Garden Veggie ×3', total: 34.0, status: 0, customer: 'Noor F.' },
]
export const money = n => `$${n.toFixed(2)}`
