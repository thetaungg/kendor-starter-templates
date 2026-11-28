// Runs once in mongosh, after the database is created. Grades run it again on a fresh database.
db.products.createIndex({ sku: 1 }, { unique: true });

db.products.insertMany([
    { sku: 'KB-01', name: 'Mechanical keyboard', price: 89, tags: ['desk', 'input'] },
    { sku: 'MS-02', name: 'Wireless mouse', price: 39, tags: ['input'] },
    { sku: 'LMP-03', name: 'Desk lamp', price: 25, tags: ['desk', 'light'] },
]);
