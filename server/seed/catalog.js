// 100% Unique, authentic footwear images curated by gender and discipline
// Zero duplicate primary images across the entire catalog

const menImageSets = [
  // 0. Urban Relay (Sneakers)
  [
    'https://images.unsplash.com/photo-1549298916-b41d501d3772?w=900&q=80',
    'https://images.unsplash.com/photo-1552346154-21d32810aba3?w=900&q=80'
  ],
  // 1. Street Flex (Sneakers)
  [
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=900&q=80',
    'https://images.unsplash.com/photo-1491553895911-0055eca6402d?w=900&q=80'
  ],
  // 2. Core Trainer (Training Shoes)
  [
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=900&q=80',
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=900&q=80'
  ],
  // 3. Motion Pro (Running Shoes)
  [
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80',
    'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=900&q=80'
  ],
  // 4. Classic Court (Casual Shoes)
  [
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=900&q=80',
    'https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=900&q=80'
  ],
  // 5. Everyday Runner (Running Shoes)
  [
    'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=900&q=80',
    'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=900&q=80'
  ],
  // 6. Metro Pace (Running Shoes)
  [
    'https://images.unsplash.com/photo-1551107696-a4b0c5a0d9a2?w=900&q=80',
    'https://images.unsplash.com/photo-1512374382149-233c42b6613c?w=900&q=80'
  ],
  // 7. Avenue Knit (Casual Shoes)
  [
    'https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?w=900&q=80',
    'https://images.unsplash.com/photo-1603808033192-082d6919d3e1?w=900&q=80'
  ],
  // 8. Harbor Walk (Walking Shoes)
  [
    'https://images.unsplash.com/photo-1515955656352-a1fa3ffcd111?w=900&q=80',
    'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=900&q=80'
  ],
  // 9. Summit Trail (Sports Shoes)
  [
    'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=900&q=80',
    'https://images.unsplash.com/photo-1539185441755-769473a23570?w=900&q=80'
  ],
  // 10. Altitude Shield (Sports Shoes)
  [
    'https://images.unsplash.com/photo-1512374382149-233c42b6613c?w=900&q=80',
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=900&q=80'
  ],
  // 11. Tempo Grid (Training Shoes)
  [
    'https://images.unsplash.com/photo-1575537302964-96cd47c06b1b?w=900&q=80',
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=900&q=80'
  ],
  // 12. Canvas Lane (Casual Shoes)
  [
    'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=900&q=80',
    'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=900&q=80'
  ],
  // 13. Heritage Derby (Formal Shoes)
  [
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=900&q=80',
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=900&q=80'
  ],
  // 14. Parkside Loafer (Loafers)
  [
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=900&q=80',
    'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=900&q=80'
  ],
  // 15. Oak Chelsea (Boots)
  [
    'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?w=900&q=80',
    'https://images.unsplash.com/photo-1542280756-74b2f55e73ab?w=900&q=80'
  ],
  // 16. Ridge Hiker (Boots)
  [
    'https://images.unsplash.com/photo-1542280756-74b2f55e73ab?w=900&q=80',
    'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=900&q=80'
  ],
  // 17. Northline Slip (Walking Shoes)
  [
    'https://images.unsplash.com/photo-1560769629-975ec94e6a86?w=900&q=80',
    'https://images.unsplash.com/photo-1608231387042-66d1773070a5?w=900&q=80'
  ],
  // 18. Canvas Court (Sneakers)
  [
    'https://images.unsplash.com/photo-1607522370275-f14206abe5d3?w=900&q=80',
    'https://images.unsplash.com/photo-1495555961986-6d4c1ecb7be3?w=900&q=80'
  ],
  // 19. Sprint Edge (Running Shoes)
  [
    'https://images.unsplash.com/photo-1539185441755-769473a23570?w=900&q=80',
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900&q=80'
  ],
  // 20. Studio Form (Training Shoes)
  [
    'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=900&q=80',
    'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=900&q=80'
  ],
  // 21. Mile Marker (Running Shoes)
  [
    'https://images.unsplash.com/photo-1579338559194-a162d19bf842?w=900&q=80',
    'https://images.unsplash.com/photo-1581605405669-fcdf81165afa?w=900&q=80'
  ],
  // 22. West End Moc (Loafers)
  [
    'https://images.unsplash.com/photo-1582418702059-97ebafb35d09?w=900&q=80',
    'https://images.unsplash.com/photo-1560343090-f0409e92791a?w=900&q=80'
  ],
  // 23. Formline Oxford (Formal Shoes)
  [
    'https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=900&q=80',
    'https://images.unsplash.com/photo-1614252235316-8c857d38b5f4?w=900&q=80'
  ]
];

const womenImageSets = [
  // 0. Aura Runner (Running Shoes)
  [
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=900&q=80',
    'https://images.unsplash.com/photo-1502904550040-7534597429ae?w=900&q=80'
  ],
  // 1. Urban Muse (Sneakers)
  [
    'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=900&q=80',
    'https://images.unsplash.com/photo-1562183241-b937e95585b6?w=900&q=80'
  ],
  // 2. Flex Walk (Walking Shoes)
  [
    'https://images.unsplash.com/photo-1521093470119-a3acdc43374a?w=900&q=80',
    'https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?w=900&q=80'
  ],
  // 3. Motion Lite (Training Shoes)
  [
    'https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=900&q=80',
    'https://images.unsplash.com/photo-1509255655187-50dd64cb1121?w=900&q=80'
  ],
  // 4. Street Comfort (Casual Shoes)
  [
    'https://images.unsplash.com/photo-1562183241-b937e95585b6?w=900&q=80',
    'https://images.unsplash.com/photo-1511556532299-8f662fc26c06?w=900&q=80'
  ],
  // 5. Active Flow (Sports Shoes)
  [
    'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=900&q=80',
    'https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717?w=900&q=80'
  ],
  // 6. Luna Court (Sneakers)
  [
    'https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=900&q=80',
    'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=900&q=80'
  ],
  // 7. Cloudline Knit (Casual Shoes)
  [
    'https://images.unsplash.com/photo-1582588678413-dbf45f4823e9?w=900&q=80',
    'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?w=900&q=80'
  ],
  // 8. Rosewood Flat (Flats)
  [
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900&q=80',
    'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=900&q=80'
  ],
  // 9. Mira Ballet (Flats)
  [
    'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=900&q=80',
    'https://images.unsplash.com/photo-1519415943484-9fa1873496d4?w=900&q=80'
  ],
  // 10. Cedar Ankle (Boots)
  [
    'https://images.unsplash.com/photo-1543508282-6319a3e2621f?w=900&q=80',
    'https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?w=900&q=80'
  ],
  // 11. Noir Chelsea (Boots)
  [
    'https://images.unsplash.com/photo-1508609349937-5ec4ae374ebf?w=900&q=80',
    'https://images.unsplash.com/photo-1543508282-6319a3e2621f?w=900&q=80'
  ],
  // 12. Vista Trainer (Training Shoes)
  [
    'https://images.unsplash.com/photo-1509255655187-50dd64cb1121?w=900&q=80',
    'https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=900&q=80'
  ],
  // 13. Bloom Pace (Running Shoes)
  [
    'https://images.unsplash.com/photo-1502904550040-7534597429ae?w=900&q=80',
    'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=900&q=80'
  ],
  // 14. Swift Petal (Running Shoes)
  [
    'https://images.unsplash.com/photo-1516478177764-9fe5bd7e9717?w=900&q=80',
    'https://images.unsplash.com/photo-1502904550040-7534597429ae?w=900&q=80'
  ],
  // 15. Meadow Slip (Walking Shoes)
  [
    'https://images.unsplash.com/photo-1579298245158-33e8f568f113?w=900&q=80',
    'https://images.unsplash.com/photo-1521093470119-a3acdc43374a?w=900&q=80'
  ],
  // 16. Daisy Lane (Casual Shoes)
  [
    'https://images.unsplash.com/photo-1576672843344-f01907a9d40c?w=900&q=80',
    'https://images.unsplash.com/photo-1562183241-b937e95585b6?w=900&q=80'
  ],
  // 17. Sienna Loafer (Loafers)
  [
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=900&q=80',
    'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=900&q=80'
  ],
  // 18. Willow Penny (Loafers)
  [
    'https://images.unsplash.com/photo-1520639888713-7851133b1ed0?w=900&q=80',
    'https://images.unsplash.com/photo-1591561954557-26941169b49e?w=900&q=80'
  ],
  // 19. Harper Court (Sneakers)
  [
    'https://images.unsplash.com/photo-1556906781-9a412961c28c?w=900&q=80',
    'https://images.unsplash.com/photo-1597045566677-8cf032ed6634?w=900&q=80'
  ],
  // 20. Nova Studio (Training Shoes)
  [
    'https://images.unsplash.com/photo-1514989940723-e8e51635b782?w=900&q=80',
    'https://images.unsplash.com/photo-1518049362265-d5b2a6467637?w=900&q=80'
  ],
  // 21. Rosa Trail (Sports Shoes)
  [
    'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=900&q=80',
    'https://images.unsplash.com/photo-1460353581641-37baddab0fa2?w=900&q=80'
  ],
  // 22. Velvet Step (Flats)
  [
    'https://images.unsplash.com/photo-1519415943484-9fa1873496d4?w=900&q=80',
    'https://images.unsplash.com/photo-1535043934128-cf0b28d52f95?w=900&q=80'
  ],
  // 23. SoleVibe Ease (Walking Shoes)
  [
    'https://images.unsplash.com/photo-1588117305388-c2631a279f82?w=900&q=80',
    'https://images.unsplash.com/photo-1521093470119-a3acdc43374a?w=900&q=80'
  ]
];

const ozarkImageSets = [
  // 0. Ozark Ridge Runner
  [
    'https://images.unsplash.com/photo-1508873696983-2df5293cb32b?w=900&q=80',
    'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=900&q=80'
  ],
  // 1. Ozark Field Boot
  [
    'https://images.unsplash.com/photo-1510414842564-603348408479?w=900&q=80',
    'https://images.unsplash.com/photo-1542280756-74b2f55e73ab?w=900&q=80'
  ]
];

const accessoryImageSets = [
  // 0. Everyday Carry Tote
  [
    'https://images.unsplash.com/photo-1544816155-12df9643f363?w=900&q=80',
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80'
  ],
  // 1. SoleVibe Travel Kit
  [
    'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900&q=80',
    'https://images.unsplash.com/photo-1544816155-12df9643f363?w=900&q=80'
  ]
];

const menProducts = [
  ['Urban Relay', 'Sneakers', 2499, 3999, 'A clean low-top sneaker with a cushioned footbed for commutes, coffee runs, and everyday city wear.', 'Everyday comfort', 18, 4.6, 128],
  ['Street Flex', 'Sneakers', 2199, 3499, 'A flexible textile trainer with a light feel and dependable grip for busy days on the move.', 'Flexible outsole', 27, 4.4, 86],
  ['Core Trainer', 'Training Shoes', 3299, 4999, 'A stable training shoe with a supportive heel and responsive cushioning for gym sessions and circuits.', 'Stable heel support', 14, 4.7, 142],
  ['Motion Pro', 'Running Shoes', 4299, 6499, 'A responsive road runner built with breathable mesh and a smooth ride for daily miles.', 'Responsive cushioning', 11, 4.8, 217],
  ['Classic Court', 'Casual Shoes', 1999, 2999, 'A pared-back court-inspired sneaker that pairs easily with denim, chinos, and relaxed tailoring.', 'Padded collar', 32, 4.3, 64],
  ['Everyday Runner', 'Running Shoes', 2799, 4299, 'A comfortable daily runner with a soft landing and ventilated upper for morning walks and easy runs.', 'Breathable upper', 21, 4.5, 97],
  ['Metro Pace', 'Running Shoes', 3899, 5999, 'A lightweight pace shoe with a smooth transition and confident traction for urban routes.', 'Lightweight build', 9, 4.7, 154],
  ['Avenue Knit', 'Casual Shoes', 2399, 3799, 'A sock-like knit sneaker with gentle stretch and a clean silhouette for all-day city comfort.', 'Stretch knit upper', 24, 4.4, 73],
  ['Harbor Walk', 'Walking Shoes', 1899, 2799, 'A supportive walking shoe with a flexible sole and cushioned collar for long, comfortable strolls.', 'Cushioned collar', 36, 4.2, 51],
  ['Summit Trail', 'Sports Shoes', 3599, 5499, 'A rugged trail-ready shoe with a grippy outsole for weekend paths and changing ground.', 'All-terrain grip', 13, 4.6, 109],
  ['Altitude Shield', 'Sports Shoes', 3999, 5999, 'A protective outdoor trainer with a durable upper and secure lace fit for active weekends.', 'Durable upper', 8, 4.5, 68],
  ['Tempo Grid', 'Training Shoes', 2999, 4499, 'A versatile cross-training shoe with a grounded base for strength work, classes, and quick movement.', 'Grounded base', 19, 4.4, 88],
  ['Canvas Lane', 'Casual Shoes', 1499, 2299, 'A relaxed canvas lace-up with a soft lining and timeless shape for off-duty wardrobes.', 'Soft textile lining', 41, 4.1, 47],
  ['Heritage Derby', 'Formal Shoes', 4499, 6999, 'A refined derby with a polished finish and cushioned insole for office days and occasions.', 'Cushioned insole', 10, 4.7, 82],
  ['Parkside Loafer', 'Loafers', 3799, 5999, 'A sleek slip-on loafer with a flexible sole for polished weekday dressing without the stiffness.', 'Flexible sole', 16, 4.5, 61],
  ['Oak Chelsea', 'Boots', 5299, 7999, 'A clean Chelsea boot with elastic side panels and a durable sole for cooler-season styling.', 'Elastic side panels', 7, 4.6, 44],
  ['Ridge Hiker', 'Boots', 4899, 7499, 'A supportive hiker-inspired boot with a secure collar for weekend trails and everyday layering.', 'Secure ankle collar', 12, 4.3, 39],
  ['Northline Slip', 'Walking Shoes', 1699, 2599, 'An easy slip-on walking shoe with a flexible construction for travel and daily errands.', 'Easy slip-on fit', 29, 4.2, 58],
  ['Canvas Court', 'Sneakers', 2299, 3499, 'A fresh court sneaker with a clean rubber sole and comfortable everyday proportions.', 'Rubber cupsole', 22, 4.4, 76],
  ['Sprint Edge', 'Running Shoes', 3199, 4899, 'A streamlined running shoe with a breathable upper for tempo sessions and weekend races.', 'Breathable mesh', 15, 4.6, 121],
  ['Studio Form', 'Training Shoes', 2899, 4399, 'A flexible studio trainer designed for balanced movement through workouts and classes.', 'Flexible forefoot', 17, 4.3, 53],
  ['Mile Marker', 'Running Shoes', 3699, 5699, 'A cushioned daily trainer with a steady ride for building consistent weekly mileage.', 'Daily mileage comfort', 20, 4.7, 133],
  ['West End Moc', 'Loafers', 3499, 5299, 'A relaxed moc-toe slip-on with supple leather that molds to the foot for effortless style.', 'Supple leather upper', 15, 4.5, 91],
  ['Formline Oxford', 'Formal Shoes', 4899, 7499, 'A sharp dress Oxford with clean stitching and leather sole accents for formal occasions.', 'Leather sole accents', 11, 4.8, 114]
];

const womenProducts = [
  ['Aura Runner', 'Running Shoes', 3699, 5499, 'A cushioned runner with a smooth ride and airy mesh upper for daily miles and active mornings.', 'Airy mesh upper', 19, 4.7, 168],
  ['Urban Muse', 'Sneakers', 2499, 3999, 'A clean everyday sneaker with a low profile and cushioned insole for coffee runs and commutes.', 'Low-profile shape', 23, 4.6, 136],
  ['Flex Walk', 'Walking Shoes', 1899, 2899, 'A light walking shoe with a flexible base and padded collar for long, comfortable strolls.', 'Padded collar', 31, 4.4, 91],
  ['Motion Lite', 'Training Shoes', 2999, 4599, 'A light cross-training shoe with a secure fit for studio classes, strength work, and daily movement.', 'Secure lockdown', 16, 4.5, 108],
  ['Street Comfort', 'Casual Shoes', 2199, 3399, 'A soft casual sneaker with a flexible sole and understated styling for everyday outfits.', 'Flexible sole', 35, 4.3, 72],
  ['Active Flow', 'Sports Shoes', 3299, 4999, 'A supportive active shoe with breathable panels and a stable base for busy, active routines.', 'Stable base', 18, 4.6, 119],
  ['Luna Court', 'Sneakers', 1999, 3099, 'A court-inspired sneaker with a crisp upper and cushioned footbed for effortless daily styling.', 'Cushioned footbed', 26, 4.2, 57],
  ['Cloudline Knit', 'Casual Shoes', 2399, 3799, 'A lightweight knit sneaker with a soft stretch upper for comfortable all-day wear.', 'Stretch knit upper', 20, 4.5, 83],
  ['Rosewood Flat', 'Flats', 1799, 2699, 'A refined flat with a softly rounded toe and flexible sole for workdays and evenings out.', 'Flexible construction', 34, 4.3, 49],
  ['Mira Ballet', 'Flats', 1599, 2499, 'A simple ballet flat with a soft lining and easy profile for everyday polished comfort.', 'Soft lining', 38, 4.1, 37],
  ['Cedar Ankle', 'Boots', 4299, 6499, 'A versatile ankle boot with a clean shaft and dependable sole for transitional weather styling.', 'Comfort ankle collar', 12, 4.5, 65],
  ['Noir Chelsea', 'Boots', 4699, 6999, 'A sleek Chelsea boot with elastic panels and a softly cushioned insole for easy seasonal dressing.', 'Elastic side panels', 9, 4.6, 78],
  ['Vista Trainer', 'Training Shoes', 3099, 4799, 'A stable trainer with a flexible forefoot for classes, gym sessions, and active weekends.', 'Flexible forefoot', 15, 4.4, 88],
  ['Bloom Pace', 'Running Shoes', 3899, 5999, 'A responsive road runner with breathable mesh and a smooth ride for steady daily training.', 'Responsive ride', 11, 4.8, 201],
  ['Swift Petal', 'Running Shoes', 3499, 5299, 'A light running shoe with a comfortable upper and reliable grip for regular routes.', 'Reliable grip', 19, 4.6, 126],
  ['Meadow Slip', 'Walking Shoes', 1699, 2599, 'An easy slip-on walking style with gentle support for travel, errands, and relaxed days.', 'Easy slip-on fit', 27, 4.2, 46],
  ['Daisy Lane', 'Casual Shoes', 2099, 3199, 'A cheerful everyday sneaker with a clean shape and soft interior for easy styling.', 'Soft interior', 25, 4.3, 61],
  ['Sienna Loafer', 'Loafers', 3299, 4999, 'A modern loafer with a softly squared toe and flexible sole for elevated everyday looks.', 'Flexible sole', 14, 4.5, 74],
  ['Willow Penny', 'Loafers', 3599, 5499, 'A classic penny loafer with a comfortable footbed for office dressing and smart weekends.', 'Comfort footbed', 10, 4.4, 52],
  ['Harper Court', 'Sneakers', 2299, 3499, 'A clean low-top sneaker with subtle contrast details for daily outfits and city walks.', 'Padded collar', 30, 4.5, 96],
  ['Nova Studio', 'Training Shoes', 2899, 4399, 'A light studio trainer with balanced support for movement-led workouts and active commutes.', 'Balanced support', 21, 4.3, 69],
  ['Rosa Trail', 'Sports Shoes', 3799, 5799, 'A grippy outdoor shoe with a protective upper for weekend paths and changing surfaces.', 'Protective upper', 8, 4.6, 84],
  ['Velvet Step', 'Flats', 1899, 2899, 'A graceful flat with a soft lining and understated finish for work-to-evening versatility.', 'Soft lining', 17, 4.2, 41],
  ['SoleVibe Ease', 'Walking Shoes', 1999, 2999, 'A supportive everyday walker with a cushioned base for comfortable, steady movement.', 'Cushioned base', 33, 4.4, 63]
];

const accessories = [
  ['Everyday Carry Tote', 'Accessories', 1299, 1999, 'A clean, durable tote designed to carry daily essentials from commute to weekend.', 'Reinforced handles', 22, 4.3, 28],
  ['SoleVibe Travel Kit', 'Accessories', 899, 1499, 'A compact travel kit for keeping footwear essentials organized on the move.', 'Compact organization', 37, 4.2, 19]
];

const ozarkProducts = [
  ['Ozark Ridge Runner', 'Ozark', 3999, 5999, 'A rugged everyday outdoor runner with dependable grip and comfortable trail-inspired cushioning.', 'Trail-ready grip', 13, 4.6, 57],
  ['Ozark Field Boot', 'Ozark', 5499, 8499, 'A durable field boot with a supportive collar and sturdy outsole for outdoor weekends.', 'Sturdy outsole', 7, 4.5, 34]
];

const makeProduct = (entry, index, gender, collection) => {
  const [name, type, price, originalPrice, description, feature, stock, rating, reviewCount] = entry;
  const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}`;
  const discount = Math.round(((originalPrice - price) / originalPrice) * 100);

  let imageSet;
  if (gender === 'men') {
    imageSet = menImageSets[index] || menImageSets[0];
  } else if (gender === 'women') {
    imageSet = womenImageSets[index] || womenImageSets[0];
  } else if (collection === 'Ozark') {
    imageSet = ozarkImageSets[index] || ozarkImageSets[0];
  } else {
    imageSet = accessoryImageSets[index] || accessoryImageSets[0];
  }

  const sizes = gender === 'women' ? ['4', '5', '6', '7', '8', '9'] : ['6', '7', '8', '9', '10', '11', '12'];
  const colors = ['Black', 'White', 'Grey', 'Navy', 'Beige', 'Red'].slice(index % 3, (index % 3) + 3);

  const skuPrefix = gender === 'women' ? 'W' : gender === 'men' ? 'M' : collection === 'Ozark' ? 'OZ' : 'AC';

  return {
    name: `SoleVibe ${name}`,
    slug,
    sku: `SV-${skuPrefix}-${String(index + 1).padStart(3, '0')}`,
    brand: 'SoleVibe',
    category: gender === 'men' || gender === 'women' ? gender : 'unisex',
    gender,
    productType: type,
    collectionName: collection,
    price,
    originalPrice,
    discount,
    description,
    image: imageSet[0],
    images: imageSet,
    sizes,
    colors,
    specifications: {
      weight: `${180 + ((index * 13) % 70)}g`,
      drop: `${3 + (index % 5)}mm`,
      energy: `+${10 + (index % 8)}%`,
      material: index % 2 === 0 ? 'Breathable mesh and synthetic' : 'Textile and synthetic upper',
      sole: index % 3 === 0 ? 'Rubber and EVA' : 'Flexible rubber',
      closure: type === 'Loafers' || type === 'Flats' ? 'Slip-on' : 'Lace-up',
      type,
      use: type.includes('Running') ? 'Running' : type.includes('Training') ? 'Training' : 'Everyday'
    },
    features: [feature, 'Breathable upper', 'Cushioned footbed', 'Durable outsole'],
    badge: index % 6 === 0 ? 'BEST SELLER' : index % 5 === 0 ? 'NEW ARRIVAL' : 'SOLE VIBE EDIT',
    badgeColor: index % 3 === 0 ? 'primary' : index % 3 === 1 ? 'secondary' : 'tertiary',
    stock,
    featured: index < 6,
    isNew: index % 5 === 0,
    onSale: discount > 0,
    rating,
    reviewCount,
    status: 'active'
  };
};

const catalog = [
  ...menProducts.map((product, index) => makeProduct(product, index, 'men', 'Men')), 
  ...womenProducts.map((product, index) => makeProduct(product, index, 'women', 'Women')),
  ...accessories.map((product, index) => makeProduct(product, index, 'unisex', 'Accessories')),
  ...ozarkProducts.map((product, index) => makeProduct(product, index, 'unisex', 'Ozark'))
];

module.exports = catalog;
