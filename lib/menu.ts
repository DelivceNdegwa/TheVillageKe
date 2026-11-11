// The Village menu, transcribed from the menu the restaurant published in its Instagram
// "MENU" highlight (prices in Kenya shillings). Photos are the restaurant's own posts.

export type Dish = { name: string; price: number | string; note?: string; photo?: string };
export type Section = { id: string; title: string; when?: string; columns?: [string, string]; dishes: Dish[]; story?: string };
export type Course = { id: string; label: string; sections: Section[] };

export const menu: Course[] = [
  {
    id: 'breakfast',
    label: 'Breakfast & brunch',
    sections: [
      {
        id: 'all-day-breakfast',
        title: 'All day breakfast',
        dishes: [
          { name: 'English Breakfast', price: 1200, note: 'Butter beans cooked in rich tomato, eggs to your liking, chicken sausage, beef bacon, grilled tomatoes and onions, fresh baked bread, butter and jam', photo: 'english-breakfast' },
          { name: 'Mediterranean Shakshuka', price: 1200, note: 'Poached farm eggs gently simmered in a rich, spiced tomato and red pepper sauce with garlic, eggplant and fresh herbs, with creamy guacamole, artisanal butter and house-made jam' },
          { name: 'Mediterranean Breakfast', price: 1300, note: 'Toasted sourdough topped with creamy hummus, roasted eggplant, poached eggs, pickled onion and chilli butter sauce' },
          { name: 'Avocado on Toast', price: 1100, note: 'Toasted sourdough layered with beetroot, potato and garlic purée, topped with poached eggs, fresh rocket and parmesan shavings' },
          { name: 'Steak & Eggs Breakfast', price: 1200, note: 'Toasted sourdough with salsa verde, pan-seared premium beef fillet, caramelised onions, sautéed mushrooms, eggs to your liking and micro greens', photo: 'eggs-brioche' },
          { name: 'Egg Benedict Breakfast', price: 1200, note: 'Toasted brioche with shaved parmesan, beef bacon, eggs to your liking, hollandaise sauce and micro greens' },
          { name: 'Cheese & Tomato Breakfast', price: 1100, note: 'Toasted sourdough with mozzarella and aged cheddar, roasted tomatoes, a folded cheese omelette, basil oil, balsamic reduction and micro greens' },
          { name: 'Savory Waffle Breakfast', price: 1100, note: 'Golden waffles topped with poached eggs, rocket and parmesan' },
          { name: 'Granola Bowl', price: 950, note: 'Homemade granola with natural yogurt, seasonal fruits, a drizzle of honey and fresh mint' },
          { name: 'Seasonal Fruit Salad', price: 800, note: 'A selection of fresh seasonal fruits, delicately dressed with freshly squeezed orange juice' },
          { name: 'Toast & Eggs', price: 800, note: 'Toasted sourdough served with eggs to your liking. Available daily, 7am to 12pm (butter and jam not included)' },
        ],
      },
      {
        id: 'somali-breakfast',
        title: 'Traditional Somali breakfast',
        story: 'Served with malawax (thin pancakes), chapati or canjeero.',
        dishes: [
          { name: 'Beef Suqaar', price: 900, photo: 'malawax' },
          { name: 'Liver Suqaar', price: 900 },
        ],
      },
      {
        id: 'pancakes',
        title: 'Pancakes',
        dishes: [
          { name: 'Tiramisu Pancake', price: 1350, note: 'Fluffy pancakes layered with rich mascarpone cream, berries, ladyfinger crumbs and cocoa dust' },
          { name: 'Blueberry Pancakes', price: 1350, note: 'Light, fluffy pancakes topped with blueberry compote, fresh berries, whipped cream and icing sugar', photo: 'mini-pancakes' },
          { name: 'Kinder Bueno Pancakes', price: 1350, note: 'Fluffy pancakes finished with chocolate sauces, fresh strawberries, blueberries and dark chocolate chips' },
          { name: 'Suzette Pancakes', price: 1350, note: 'Thin pancakes delicately cooked in an orange-butter sauce' },
          { name: 'Classic Pancakes', price: 1350, note: 'Fluffy pancakes garnished with seasonal fruits, maple syrup and a sprinkle of icing sugar', photo: 'pancakes' },
        ],
      },
      {
        id: 'toast-waffles',
        title: 'French toast & waffles',
        dishes: [
          { name: 'Classic French Toast', price: 1100, note: 'Pan-fried brioche with butter, topped with seasonal berries, maple syrup, icing sugar and edible flowers', photo: 'french-toast' },
          { name: 'Lotus French Toast', price: 1300, note: 'Butter-toasted brioche adorned with berries, Lotus crumble and a drizzle of Lotus cream' },
          { name: 'Pistachio Kunafa French Toast', price: 1300, note: 'Pan-fried brioche coated in kunafa, topped with pistachios, white chocolate drops and pistachio sauce, finished with whipped cream' },
          { name: 'Oreo Crumble Waffle', price: 1200, note: 'Crisp waffle topped with Oreo crumble and chocolate sauce, finished with icing sugar, vanilla ice cream and seasonal fruits' },
          { name: 'Classic Belgian Waffle', price: 1000, note: 'Crispy baked waffle served with seasonal fruits, maple syrup or honey and a dusting of icing sugar' },
          { name: 'Nutella & KitKat Waffle', price: 1200, note: 'Golden waffle adorned with Nutella, crushed hazelnuts, berries, KitKat pieces and icing sugar' },
        ],
      },
      {
        id: 'pastries',
        title: 'Pastries',
        story: 'Coffee offer: a complimentary pastry with every coffee, served daily 7am to 11am.',
        dishes: [
          { name: 'Butter Croissant', price: 300, photo: 'pastries' },
          { name: 'Chocolate Croissant', price: 350 },
          { name: 'Almond Croissant', price: 350 },
          { name: 'Pistachio Croissant', price: 450 },
        ],
      },
    ],
  },
  {
    id: 'mains',
    label: 'Lunch & dinner',
    sections: [
      {
        id: 'somali',
        title: 'Traditional Somali food',
        story: 'Every Friday, order Baris & Hilib or Biryani and get a fresh juice of your choice, free.',
        dishes: [
          { name: 'Baris & Hilib', price: 1800, note: 'Goat served with traditional rice', photo: 'baris-hilib' },
          { name: 'Baris & Roasted Chicken', price: 1700, note: 'Served with rice or chips, to your choice' },
          { name: 'Baris & Suqaar', price: 1500, note: 'Chicken or beef, served with traditional rice' },
          { name: 'Biryani', price: 1450, note: 'Served with goat or chicken, to your choice' },
        ],
      },
      {
        id: 'mains',
        title: 'Specials & mains',
        dishes: [
          { name: 'Greek Style Lamb Chops', price: 2000, note: 'Grilled to perfection, garnished with chimichurri and onion rings, served with green rice and demi-glace' },
          { name: 'Beef Medallions', price: 2200, note: 'Premium beef fillet medallions with velvety mashed potatoes, mushroom sauce and steamed vegetables' },
          { name: 'Sea Bass Steak', price: 2000, note: 'On a bed of seasonal sautéed greens, with lemon and chimichurri' },
          { name: 'Grilled Fish Fillet', price: 1800, note: 'Catch of the day, grilled and served atop artichoke and cherry tomato salad with mash' },
          { name: 'Fish & Chips', price: 1450, note: 'Golden fried fish served with tartar sauce, chilli sauce and lemon' },
          { name: 'Chicken Crunchy Schnitzel', price: 1550, note: 'Breaded and fried chicken breast with mashed potato, asparagus and aioli' },
          { name: 'Sweet & Sour Chicken', price: 1700, note: 'Chicken thighs braised with seasonal vegetables in a sweet and sour sauce, with steamed rice' },
          { name: 'Oven-Baked Chicken', price: 1500, note: 'Marinated half spring chicken, slow-roasted overnight, served with fries', photo: 'steak-plate' },
          { name: 'Grilled Rib Eye Steak', price: 2700, note: 'Bone-in rib eye with chimichurri, garlic confit and creamy mashed potatoes' },
          { name: 'Sirloin Steak', price: 2700, note: 'Tender sirloin, grilled and served with butternut and potato mash, asparagus and mushroom sauce' },
          { name: 'Moroccan Fish Tagine', price: 2000, note: 'Catch of the day simmered in a rich tomato sauce with sweet peppers, chickpeas and parsley, served with rice' },
          { name: 'Halloumi Skewers', price: 1450, note: 'Halloumi, sweet pepper and onion skewers with herbs and olive oil, golden fries and aioli' },
        ],
      },
      {
        id: 'platters',
        title: 'To share',
        dishes: [
          { name: 'Meat Platter', price: 6000, note: '6 wings, 2 beef skewers, 2 chicken skewers, 6 chicken nuggets and 2 lamb chops, with rice, chips, aioli and chimichurri', photo: 'feast' },
          { name: 'Catch of the Day', price: 1450, note: 'Grilled and served atop an artichoke and cherry tomato salad with creamy mashed potatoes' },
        ],
      },
      {
        id: 'pasta',
        title: 'Pasta',
        dishes: [
          { name: 'Chicken Alfredo', price: 1300, note: 'Linguini tossed with chicken breast in a creamy mushroom sauce, finished with basil and parmesan', photo: 'pasta' },
          { name: 'Penne Arrabbiata', price: 1100, note: 'Penne in a garlic, cherry tomato and red chilli sauce, finished with basil and parmesan' },
          { name: 'Beef Stroganoff', price: 1500, note: 'Tender beef fillet strips sautéed with garlic, onion, mushrooms and broccoli in a creamy sauce with parmesan and basil' },
          { name: 'Seafood Pasta', price: 1500, note: 'Shrimp sautéed with garlic, red chilli, sage and onions, with tagliatelle in a delicate white sauce', photo: 'pasta-trio' },
        ],
      },
      {
        id: 'pizza',
        title: 'Pizza',
        story: 'Pizza offer: buy one pizza, get one free, on select days from opening until midday.',
        dishes: [
          { name: 'Mushroom & Onion Pizza', price: 1300, note: 'Hand-stretched dough with pomodoro sauce, mozzarella, fresh basil and olive oil' },
          { name: 'Classic Margherita', price: 1100, note: 'Pomodoro sauce, mozzarella, basil leaves, sea salt and olive oil' },
          { name: 'Beef & Peppers Pizza', price: 1500, note: 'BBQ base with mozzarella, tender beef, red onion, oregano and fresh basil' },
          { name: 'Chicken BBQ Pizza', price: 1300, note: 'Mozzarella and BBQ sauce topped with grilled chicken, coriander and onion', photo: 'pizza' },
          { name: 'White Sauce & Blue Cheese Pizza', price: 1300, note: 'Creamy white sauce with mozzarella and blue cheese, toasted walnuts and honey' },
        ],
      },
      {
        id: 'burgers',
        title: 'Burgers & sandwiches',
        story: 'Make it a meal: every burger comes with golden fries and a soft drink at no extra cost. Sandwiches come with a soft drink at lunch on select days.',
        dishes: [
          { name: 'Beef Burger', price: 1200, note: 'Juicy beef patty in a brioche bun with spicy aioli, lettuce, tomato and onion, with fries and coleslaw' },
          { name: 'Crunchy Chicken Burger', price: 1300, note: 'Crisp fried chicken breast with spicy aioli, lettuce, tomato and onion, with fries and coleslaw' },
          { name: 'Classic Cheese Burger', price: 1300, note: '100% premium beef patty with aioli, lettuce, tomato, cucumber pickles, onion and melted cheese', photo: 'burger' },
          { name: 'Grilled Chicken Sandwich', price: 1200, note: 'Rustic ciabatta with BBQ sauce, roasted sweet peppers, lettuce and red onion, with fries' },
          { name: 'Beef Fillet Steak Sandwich', price: 1300, note: 'Pan-seared beef fillet in ciabatta with parmesan, rocket, mustard, tomatoes, chimichurri and aioli, with fries' },
          { name: 'Antipasti & Mozzarella Sandwich', price: 1200, note: 'Grilled antipasti vegetables with mozzarella, salsa verde and rocket, with fries' },
          { name: 'Egg Sandwich', price: 1000, note: 'Chopped egg salad with crispy fried onion, fresh chives, mayonnaise, rocket, tomato and cucumber' },
        ],
      },
      {
        id: 'starters',
        title: 'Starters',
        dishes: [
          { name: 'Prawns Tempura', price: 1400, note: 'Panko-coated prawns, with aioli, lemon and tartar sauce' },
          { name: 'Home Fries', price: 900, note: 'Crispy fried potatoes with a sweet-and-spicy creamy sauce' },
          { name: 'Italian Style Prawns', price: 1200, note: 'Sautéed with garlic, butter, cherry tomatoes, olive oil and basil, with parmesan and artisan bread' },
          { name: 'Lamb Croquettes', price: 1100, note: 'Golden fried lamb croquettes on hummus with a drizzle of chimichurri', photo: 'flatlay-starters' },
          { name: 'Mozzarella Sticks', price: 950, note: 'Crispy fried mozzarella with salsa verde and Italian tomato sauce' },
          { name: 'Vegetable Tempura', price: 1200, note: 'Crisp seasonal vegetables in tempura batter with Greek-spiced yogurt' },
          { name: 'Caramelised Beef Sirloin', price: 1200, note: 'Pan-seared sirloin with rocket, honey mustard dressing and caramelised onions' },
          { name: 'Buffalo Chicken Wings', price: 1300, note: 'Glazed with buffalo sauce and finished with parmesan' },
          { name: 'Honey Ginger Chicken Wings', price: 1300, note: 'Glazed in honey butter and ginger sauce, finished with dried parsley' },
        ],
      },
      {
        id: 'hummus',
        title: 'Hummus all day',
        dishes: [
          { name: 'Classic Hummus', price: 900, note: 'Creamy chickpea dip with garlic, paprika, parsley and extra virgin olive oil, with pita' },
          { name: 'Falafel', price: 1000, note: 'Deep-fried chickpea patties on creamy hummus with white tahini and pita' },
          { name: 'Beef Minced Hummus', price: 1300, note: 'Slow-cooked minced beef on creamy hummus with parsley and olive oil, with pita' },
          { name: 'Hummus Shakshuka', price: 1200, note: 'Eggs poached in spicy tomato sauce on creamy hummus, with parsley, olive oil and pita' },
        ],
      },
      {
        id: 'salads',
        title: 'Salads',
        dishes: [
          { name: 'Niçoise Salad', price: 1100, note: 'Baby potatoes, fine green beans, iceberg, cucumber, red onion and tomatoes, crowned with seared tuna and herb vinaigrette' },
          { name: 'Caesar Salad', price: 1300, note: 'Romaine and iceberg with avocado, capers, grilled chicken, croutons and Caesar dressing, with parmesan' },
          { name: 'Apple & Spinach Salad', price: 1200, note: 'Spinach and iceberg with red apple, walnuts and feta in a honey-mustard vinaigrette' },
          { name: 'Greek Salad', price: 1200, note: 'Iceberg, cucumber, tomato, onion and Kalamata olives with lemon, olive oil and Greek feta' },
        ],
      },
    ],
  },
  {
    id: 'drinks',
    label: 'Coffee, drinks & sweets',
    sections: [
      {
        id: 'espresso',
        title: 'Espresso bar',
        columns: ['Hot', 'Iced'],
        dishes: [
          { name: 'Americano', price: '250 / 300' }, { name: 'Cappuccino', price: '350 / 400', photo: 'latte' }, { name: 'Latte', price: '350 / 400' },
          { name: 'Flat White', price: 300 }, { name: 'Cortado', price: 300 }, { name: 'Espresso', price: 200 }, { name: 'Affogato', price: 400 }, { name: 'Frappe', price: 450 },
        ],
      },
      {
        id: 'signature',
        title: 'Signature coffee',
        columns: ['Hot', 'Iced'],
        dishes: [
          { name: 'Caramel Macchiato', price: '300 / 350' }, { name: 'Spanish Latte', price: '400 / 450' }, { name: 'Toffee Latte', price: '500 / 550' },
          { name: 'Coconut Latte', price: '400 / 450' }, { name: 'Lotus Latte', price: 500 },
        ],
      },
      {
        id: 'chocolate',
        title: 'Chocolate bar',
        columns: ['Hot', 'Iced'],
        dishes: [
          { name: 'Classic Mocha', price: '400 / 450' }, { name: 'Mandarin Mocha', price: '400 / 450' }, { name: 'Pistachio Mocha', price: '500 / 550' },
          { name: 'Nutella Chocolate', price: '500 / 550' }, { name: 'Classic Chocolate', price: '400 / 400' },
        ],
      },
      {
        id: 'tea',
        title: 'Tea time',
        dishes: [
          { name: 'Hibiscus', price: 350 }, { name: 'Turmeric Dawa', price: 400 }, { name: 'Moroccan Tea', price: 300 }, { name: 'Green Tea', price: 350 },
          { name: 'Flower Tea', price: 400 }, { name: 'Karak Chai', price: 400 }, { name: 'Kenyan Tea', price: 350 }, { name: 'Somali Chai', price: 400 },
        ],
      },
      {
        id: 'mocktails',
        title: 'Mocktails',
        dishes: [
          { name: 'Classic', price: 500, note: 'Lemon, mint, Sprite' }, { name: 'Fancy Mojito', price: 600, note: 'Mint, coconut and vanilla syrup, lime juice, Sprite' },
          { name: 'Blueberry Flex Lemonade', price: 600, note: 'Fresh blueberries, mint, lime' }, { name: 'Tamarind', price: 600, note: 'Lemon, mint, tamarind, soda water' },
          { name: 'Strawberry Mojito', price: 600, note: 'Strawberry, lime, mint' }, { name: 'Tangy Passion', price: 600, note: 'Fresh passion, lime, Sprite' },
        ],
      },
      {
        id: 'shakes',
        title: 'Creamy shakes',
        dishes: [
          { name: 'Vanilla', price: 600, note: 'Vanilla ice cream, milk' }, { name: 'Strawberry', price: 600, note: 'Strawberry ice cream, milk' },
          { name: 'Espresso Shake', price: 650, note: 'Vanilla ice cream, espresso, milk' }, { name: 'Lotus Munch', price: 700, note: 'Vanilla ice cream, Lotus biscuits, milk' },
          { name: 'Nutty Date', price: 700, note: 'Vanilla ice cream, dates, nuts, banana' }, { name: 'Dubai Craze', price: 750, note: 'Vanilla ice cream, knafeh, strawberry, pistachio' },
          { name: 'Avo Shake', price: 750, note: 'Vanilla, avocado, milk' }, { name: 'Pistachio Shake', price: 750, note: 'Vanilla, pistachio sauce, nuts, milk' },
        ],
      },
      {
        id: 'smoothies',
        title: 'Smoothies & fresh juice',
        dishes: [
          { name: 'Sunny Mango', price: 600, note: 'Mango, banana, cashew, mint, coconut, yoghurt' },
          { name: 'Detoxer', price: 600, note: 'Spinach, cucumber, pineapple, red apple, mint, ginger, lime juice, honey' },
          { name: 'Berry', price: 700, note: 'Mixed berries, chia seeds, oat milk, beetroot, honey, coconut, dates' },
          { name: 'Good Morning', price: 750, note: 'Granola, banana, peanuts, natural yoghurt, honey' },
          { name: 'Mango Juice', price: 500 }, { name: 'Orange Juice', price: 600 }, { name: 'Pineapple & Mint', price: 550 }, { name: 'Passion Juice', price: 500 },
        ],
      },
      {
        id: 'cakes',
        title: 'Cakes, desserts & pies',
        dishes: [
          { name: 'Salted Caramel', price: 650 }, { name: 'Carrot Cake', price: 600 }, { name: 'Ferrero Rocher', price: 650 }, { name: 'Strawberry Short', price: 650 },
          { name: 'Blueberry Cheesecake', price: 750 }, { name: 'Lotus Cheese Cake', price: 750 }, { name: 'Kunafeh Cake', price: 600 }, { name: 'Om Ali Cake', price: 600 },
          { name: 'Chicken Pie', price: 450 }, { name: 'Cheese Pie', price: 450 },
        ],
      },
      {
        id: 'soft',
        title: 'Soft drinks & water',
        dishes: [
          { name: 'Fanta, Coke or Sprite', price: 200 }, { name: 'Coke Zero', price: 250 }, { name: 'Soda Water', price: 200 },
          { name: 'Still Water', price: '200 / 250', note: '500ml / 1 litre' }, { name: 'Sparkling Water', price: '300 / 350', note: '500ml / 1 litre' },
        ],
      },
    ],
  },
];

export const ksh = (p: number | string) => (typeof p === 'number' ? `${p.toLocaleString('en-KE')}` : p);
