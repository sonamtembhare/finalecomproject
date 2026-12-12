// Product catalog used by the seeder.
//
// Each entry describes a real, sellable product. `imageQuery` is the search
// term used by `generate-product-images.js` to resolve a relevant, real photo.
// The generated `products.json` is committed so seeding is deterministic and
// does not depend on live image search at seed time.
//
// Keep category names human readable; the storefront derives a description and
// a category filter list from them.

const catalog = [
    // ---------------------------------------------------------------- Men's clothing
    { name: "Classic Crew Neck T-Shirt", gender: "Male", category: "T-Shirts", color: "Black", size: "M", material: "Cotton", brand: "Urban Thread", price: 799, stock: 120, imageQuery: "men black t-shirt" },
    { name: "Slim Fit Oxford Shirt", gender: "Male", category: "Shirts", color: "Blue", size: "L", material: "Cotton", brand: "Northfield", price: 1899, stock: 80, imageQuery: "men oxford shirt" },
    { name: "Stretch Denim Jeans", gender: "Male", category: "Jeans", color: "Indigo", size: "32", material: "Denim", brand: "Riverstone", price: 2499, stock: 65, imageQuery: "men denim jeans" },
    { name: "Puffer Winter Jacket", gender: "Male", category: "Jackets", color: "Navy", size: "XL", material: "Polyester", brand: "Alpine Co", price: 4599, stock: 40, imageQuery: "men puffer winter jacket" },
    { name: "Fleece Pullover Hoodie", gender: "Male", category: "Hoodies", color: "Grey", size: "M", material: "Cotton Blend", brand: "Urban Thread", price: 1799, stock: 90, imageQuery: "men hoodie sweatshirt" },
    { name: "Slim Chino Trousers", gender: "Male", category: "Trousers", color: "Beige", size: "34", material: "Cotton Twill", brand: "Northfield", price: 2199, stock: 70, imageQuery: "men chino pants" },
    { name: "Linen Casual Shirt", gender: "Male", category: "Shirts", color: "White", size: "M", material: "Linen", brand: "Coastal", price: 2099, stock: 55, imageQuery: "men linen shirt" },
    { name: "Graphic Print T-Shirt", gender: "Male", category: "T-Shirts", color: "Olive", size: "L", material: "Cotton", brand: "Streetline", price: 899, stock: 110, imageQuery: "graphic print t-shirt" },
    { name: "Bomber Jacket", gender: "Male", category: "Jackets", color: "Black", size: "L", material: "Nylon", brand: "Alpine Co", price: 3999, stock: 35, imageQuery: "men bomber jacket" },
    { name: "Cargo Shorts", gender: "Male", category: "Shorts", color: "Khaki", size: "32", material: "Cotton", brand: "Riverstone", price: 1299, stock: 75, imageQuery: "men cargo shorts" },
    { name: "Merino Wool Sweater", gender: "Male", category: "Sweaters", color: "Charcoal", size: "M", material: "Merino Wool", brand: "Northfield", price: 3299, stock: 45, imageQuery: "men wool sweater" },
    { name: "Tailored Wool Blazer", gender: "Male", category: "Blazers", color: "Grey", size: "L", material: "Wool Blend", brand: "Ascot", price: 5499, stock: 25, imageQuery: "men tailored blazer suit" },
    { name: "Pique Polo T-Shirt", gender: "Male", category: "Polo Shirts", color: "Green", size: "L", material: "Cotton Pique", brand: "Northfield", price: 1299, stock: 85, imageQuery: "men polo shirt" },
    { name: "Waterproof Trekking Jacket", gender: "Male", category: "Jackets", color: "Green", size: "L", material: "Polyester", brand: "Alpine Co", price: 6999, stock: 30, imageQuery: "outdoor trekking rain jacket" },

    // -------------------------------------------------------------- Women's clothing
    { name: "Floral Summer Dress", gender: "Female", category: "Dresses", color: "Pink", size: "S", material: "Viscose", brand: "Bloom", price: 2299, stock: 60, imageQuery: "floral summer dress woman" },
    { name: "Wrap Midi Dress", gender: "Female", category: "Dresses", color: "Navy", size: "M", material: "Viscose", brand: "Bloom", price: 2799, stock: 50, imageQuery: "woman wrap midi dress" },
    { name: "Silk Blouse", gender: "Female", category: "Tops", color: "Cream", size: "S", material: "Silk", brand: "Maison", price: 3199, stock: 45, imageQuery: "woman silk blouse top" },
    { name: "High-Waist Skinny Jeans", gender: "Female", category: "Jeans", color: "Black", size: "28", material: "Denim", brand: "Riverstone", price: 2599, stock: 70, imageQuery: "woman skinny jeans" },
    { name: "Pleated Midi Skirt", gender: "Female", category: "Skirts", color: "Maroon", size: "M", material: "Polyester", brand: "Bloom", price: 1899, stock: 55, imageQuery: "woman pleated midi skirt" },
    { name: "Oversized Knit Cardigan", gender: "Female", category: "Sweaters", color: "Beige", size: "M", material: "Acrylic", brand: "Urban Thread", price: 2399, stock: 65, imageQuery: "woman knit cardigan sweater" },
    { name: "Cotton Straight Kurti", gender: "Female", category: "Kurtis", color: "Teal", size: "M", material: "Cotton", brand: "Anaya", price: 1499, stock: 95, imageQuery: "indian cotton kurti" },
    { name: "Embroidered Banarasi Saree", gender: "Female", category: "Sarees", color: "Red", size: "Free", material: "Silk", brand: "Anaya", price: 6499, stock: 20, imageQuery: "indian silk saree" },
    { name: "Classic Denim Jacket", gender: "Female", category: "Jackets", color: "Light Blue", size: "M", material: "Denim", brand: "Riverstone", price: 2999, stock: 40, imageQuery: "woman denim jacket" },
    { name: "Bodycon Party Dress", gender: "Female", category: "Dresses", color: "Black", size: "S", material: "Polyester", brand: "Bloom", price: 2599, stock: 50, imageQuery: "woman party bodycon dress" },
    { name: "Seamless Yoga Leggings", gender: "Female", category: "Activewear", color: "Purple", size: "M", material: "Spandex", brand: "FlexFit", price: 1699, stock: 100, imageQuery: "woman yoga leggings activewear" },
    { name: "Wool Trench Coat", gender: "Female", category: "Coats", color: "Camel", size: "M", material: "Wool Blend", brand: "Maison", price: 5999, stock: 25, imageQuery: "woman trench coat" },
    { name: "Linen Palazzo Pants", gender: "Female", category: "Trousers", color: "White", size: "M", material: "Linen", brand: "Coastal", price: 1999, stock: 60, imageQuery: "woman wide leg palazzo pants" },
    { name: "Ribbed Tank Top", gender: "Female", category: "Tops", color: "White", size: "S", material: "Cotton", brand: "Streetline", price: 799, stock: 120, imageQuery: "woman ribbed tank top" },
    { name: "Basic Round Neck T-Shirt", gender: "Female", category: "T-Shirts", color: "Yellow", size: "S", material: "Cotton", brand: "Streetline", price: 699, stock: 130, imageQuery: "woman plain t-shirt" },
    { name: "Cropped Denim Jacket", gender: "Female", category: "Jackets", color: "Blue", size: "S", material: "Denim", brand: "Riverstone", price: 2699, stock: 45, imageQuery: "woman cropped denim jacket" },

    // --------------------------------------------------------------------- Footwear
    { name: "Road Runner Sneakers", gender: "Male", category: "Sneakers", color: "Blue", size: "9", material: "Mesh", brand: "Stride", price: 3499, stock: 70, imageQuery: "men running sneakers shoes" },
    { name: "Canvas Low-Top Sneakers", gender: "Male", category: "Sneakers", color: "White", size: "8", material: "Canvas", brand: "Streetline", price: 2199, stock: 85, imageQuery: "canvas low top sneakers" },
    { name: "Leather Derby Shoes", gender: "Male", category: "Formal Shoes", color: "Brown", size: "10", material: "Leather", brand: "Ascot", price: 4899, stock: 35, imageQuery: "men brown leather formal shoes" },
    { name: "All-Terrain Hiking Boots", gender: "Male", category: "Boots", color: "Tan", size: "11", material: "Leather", brand: "Alpine Co", price: 5499, stock: 30, imageQuery: "hiking boots" },
    { name: "Comfort Slide Sandals", gender: "Male", category: "Sandals", color: "Black", size: "9", material: "Rubber", brand: "FlexFit", price: 999, stock: 110, imageQuery: "men slide sandals" },
    { name: "Basketball High-Tops", gender: "Male", category: "Sneakers", color: "Red", size: "10", material: "Synthetic", brand: "Stride", price: 4299, stock: 45, imageQuery: "basketball high top sneakers" },
    { name: "Everyday Ballet Flats", gender: "Female", category: "Flats", color: "Black", size: "6", material: "Leather", brand: "Maison", price: 2499, stock: 55, imageQuery: "woman ballet flats shoes" },
    { name: "Classic Stiletto Heels", gender: "Female", category: "Heels", color: "Red", size: "7", material: "Synthetic", brand: "Bloom", price: 3299, stock: 40, imageQuery: "woman high heel shoes" },
    { name: "Leather Ankle Boots", gender: "Female", category: "Boots", color: "Brown", size: "7", material: "Leather", brand: "Maison", price: 4699, stock: 35, imageQuery: "woman leather ankle boots" },
    { name: "Platform Sneakers", gender: "Female", category: "Sneakers", color: "White", size: "6", material: "Synthetic", brand: "Streetline", price: 2999, stock: 60, imageQuery: "woman platform sneakers" },
    { name: "Wedge Sandals", gender: "Female", category: "Sandals", color: "Beige", size: "7", material: "Synthetic", brand: "Bloom", price: 2199, stock: 65, imageQuery: "woman wedge sandals" },
    { name: "Featherlight Running Shoes", gender: "Female", category: "Sneakers", color: "Pink", size: "7", material: "Mesh", brand: "Stride", price: 3799, stock: 50, imageQuery: "woman running shoes" },
    { name: "Suede Loafers", gender: "Female", category: "Loafers", color: "Tan", size: "6", material: "Leather", brand: "Ascot", price: 2899, stock: 45, imageQuery: "woman suede loafers" },
    { name: "Waterproof Rain Boots", gender: "Female", category: "Boots", color: "Green", size: "8", material: "Rubber", brand: "Coastal", price: 2599, stock: 40, imageQuery: "rain boots wellington" },

    // ------------------------------------------------------------------ Accessories
    { name: "Classic Analog Wrist Watch", gender: "Male", category: "Watches", color: "Silver", size: "Free", material: "Stainless Steel", brand: "Chrono", price: 5999, stock: 40, imageQuery: "men analog wrist watch" },
    { name: "Sport Chronograph Watch", gender: "Male", category: "Watches", color: "Black", size: "Free", material: "Stainless Steel", brand: "Chrono", price: 8499, stock: 30, imageQuery: "chronograph watch" },
    { name: "Full-Grain Leather Belt", gender: "Male", category: "Belts", color: "Brown", size: "34", material: "Leather", brand: "Ascot", price: 1499, stock: 80, imageQuery: "men leather belt" },
    { name: "Bifold Leather Wallet", gender: "Male", category: "Wallets", color: "Black", size: "Free", material: "Leather", brand: "Ascot", price: 1299, stock: 90, imageQuery: "men leather wallet" },
    { name: "Aviator Sunglasses", gender: "Male", category: "Sunglasses", color: "Gold", size: "Free", material: "Metal", brand: "Solaris", price: 1999, stock: 75, imageQuery: "aviator sunglasses" },
    { name: "Classic Baseball Cap", gender: "Male", category: "Caps", color: "Navy", size: "Free", material: "Cotton", brand: "Streetline", price: 699, stock: 140, imageQuery: "baseball cap hat" },
    { name: "Commuter Laptop Backpack", gender: "Male", category: "Backpacks", color: "Grey", size: "Free", material: "Nylon", brand: "Trailhead", price: 2999, stock: 55, imageQuery: "laptop backpack bag" },
    { name: "Canvas Messenger Bag", gender: "Male", category: "Bags", color: "Olive", size: "Free", material: "Canvas", brand: "Trailhead", price: 2499, stock: 50, imageQuery: "canvas messenger bag" },
    { name: "Chunky Wool Scarf", gender: "Female", category: "Scarves", color: "Red", size: "Free", material: "Wool", brand: "Maison", price: 1199, stock: 70, imageQuery: "wool scarf winter" },
    { name: "Structured Leather Handbag", gender: "Female", category: "Bags", color: "Tan", size: "Free", material: "Leather", brand: "Maison", price: 5499, stock: 25, imageQuery: "woman leather handbag" },
    { name: "Everyday Canvas Tote Bag", gender: "Female", category: "Bags", color: "Beige", size: "Free", material: "Canvas", brand: "Bloom", price: 1299, stock: 95, imageQuery: "canvas tote bag" },
    { name: "Minimalist Rose Gold Watch", gender: "Female", category: "Watches", color: "Rose Gold", size: "Free", material: "Stainless Steel", brand: "Chrono", price: 4999, stock: 35, imageQuery: "woman minimalist wrist watch" },
    { name: "Cat-Eye Sunglasses", gender: "Female", category: "Sunglasses", color: "Black", size: "Free", material: "Acetate", brand: "Solaris", price: 1799, stock: 65, imageQuery: "woman cat eye sunglasses" },
    { name: "Statement Pendant Necklace", gender: "Female", category: "Jewellery", color: "Gold", size: "Free", material: "Brass", brand: "Adorn", price: 1599, stock: 60, imageQuery: "woman statement necklace jewellery" },
    { name: "Printed Silk Hair Scarf", gender: "Female", category: "Scarves", color: "Multicolour", size: "Free", material: "Silk", brand: "Bloom", price: 899, stock: 100, imageQuery: "silk hair scarf" },
    { name: "Adjustable Sports Cap", gender: "Female", category: "Caps", color: "Black", size: "Free", material: "Polyester", brand: "FlexFit", price: 749, stock: 120, imageQuery: "sports cap woman" },
]

module.exports = catalog
