const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Data storage
const DATA_DIR = path.join(__dirname, 'data');

// Ensure data directory exists
async function ensureDataDir() {
    try {
        await fs.mkdir(DATA_DIR, { recursive: true });
        
        // Initialize data files if they don't exist
        const files = ['products.json', 'orders.json', 'users.json', 'categories.json'];
        for (const file of files) {
            const filePath = path.join(DATA_DIR, file);
            try {
                await fs.access(filePath);
            } catch {
                await fs.writeFile(filePath, JSON.stringify([]));
            }
        }
    } catch (error) {
        console.error('Error creating data directory:', error);
    }
}

// Read data from file
async function readData(fileName) {
    try {
        const data = await fs.readFile(path.join(DATA_DIR, fileName), 'utf8');
        return JSON.parse(data);
    } catch (error) {
        console.error(`Error reading ${fileName}:`, error);
        return [];
    }
}

// Write data to file
async function writeData(fileName, data) {
    try {
        await fs.writeFile(path.join(DATA_DIR, fileName), JSON.stringify(data, null, 2));
    } catch (error) {
        console.error(`Error writing ${fileName}:`, error);
    }
}

// API Routes

// Products API
app.get('/api/products', async (req, res) => {
    try {
        const products = await readData('products.json');
        
        // If no products in file, use default products
        if (products.length === 0) {
            const defaultProducts = [
                {
                    id: 1,
                    name: "iPhone 14 Pro Max",
                    category: "smartphones",
                    price: 154999,
                    oldPrice: 169999,
                    discount: 9,
                    rating: 4.8,
                    reviewCount: 124,
                    brand: "Apple",
                    images: ["https://images.unsplash.com/photo-1678911820853-5e5711c3d6a0?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"],
                    description: "Latest iPhone with A16 Bionic chip, Dynamic Island, and 48MP camera",
                    features: ["6.7-inch Super Retina XDR", "Always-On display", "Emergency SOS via satellite"],
                    inStock: true,
                    colors: ["Deep Purple", "Gold", "Silver", "Space Black"],
                    sizes: ["128GB", "256GB", "512GB", "1TB"],
                    tags: ["premium", "flagship", "new"]
                },
                {
                    id: 2,
                    name: "Samsung Galaxy S23 Ultra",
                    category: "smartphones",
                    price: 132999,
                    oldPrice: 149999,
                    discount: 11,
                    rating: 4.7,
                    reviewCount: 89,
                    brand: "Samsung",
                    images: ["https://images.unsplash.com/photo-1678652172382-e9c0e11caa50?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"],
                    description: "Professional-grade camera with 200MP sensor and S Pen included",
                    features: ["6.8-inch Dynamic AMOLED 2X", "200MP camera", "S Pen included"],
                    inStock: true,
                    colors: ["Phantom Black", "Cream", "Green", "Lavender"],
                    sizes: ["256GB", "512GB", "1TB"],
                    tags: ["camera", "productivity", "flagship"]
                }
            ];
            await writeData('products.json', defaultProducts);
            res.json(defaultProducts);
        } else {
            res.json(products);
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch products' });
    }
});

app.get('/api/products/:id', async (req, res) => {
    try {
        const products = await readData('products.json');
        const product = products.find(p => p.id === parseInt(req.params.id));
        
        if (!product) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        res.json(product);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch product' });
    }
});

app.post('/api/products', async (req, res) => {
    try {
        const products = await readData('products.json');
        const newProduct = {
            id: products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1,
            ...req.body,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        products.push(newProduct);
        await writeData('products.json', products);
        
        res.status(201).json(newProduct);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create product' });
    }
});

app.put('/api/products/:id', async (req, res) => {
    try {
        const products = await readData('products.json');
        const index = products.findIndex(p => p.id === parseInt(req.params.id));
        
        if (index === -1) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        products[index] = {
            ...products[index],
            ...req.body,
            updatedAt: new Date().toISOString()
        };
        
        await writeData('products.json', products);
        res.json(products[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update product' });
    }
});

app.delete('/api/products/:id', async (req, res) => {
    try {
        const products = await readData('products.json');
        const filteredProducts = products.filter(p => p.id !== parseInt(req.params.id));
        
        if (filteredProducts.length === products.length) {
            return res.status(404).json({ error: 'Product not found' });
        }
        
        await writeData('products.json', filteredProducts);
        res.json({ message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete product' });
    }
});

// Categories API
app.get('/api/categories', async (req, res) => {
    try {
        const categories = await readData('categories.json');
        
        if (categories.length === 0) {
            const defaultCategories = [
                { id: 1, name: "Smartphones", slug: "smartphones", icon: "fas fa-mobile-alt", productCount: 156 },
                { id: 2, name: "Laptops", slug: "laptops", icon: "fas fa-laptop", productCount: 89 },
                { id: 3, name: "Televisions", slug: "tv", icon: "fas fa-tv", productCount: 45 },
                { id: 4, name: "Audio", slug: "audio", icon: "fas fa-headphones", productCount: 123 },
                { id: 5, name: "Watches", slug: "watches", icon: "fas fa-clock", productCount: 67 },
                { id: 6, name: "Cameras", slug: "camera", icon: "fas fa-camera", productCount: 34 }
            ];
            await writeData('categories.json', defaultCategories);
            res.json(defaultCategories);
        } else {
            res.json(categories);
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch categories' });
    }
});

// Orders API
app.get('/api/orders', async (req, res) => {
    try {
        const orders = await readData('orders.json');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch orders' });
    }
});

app.get('/api/orders/:id', async (req, res) => {
    try {
        const orders = await readData('orders.json');
        const order = orders.find(o => o.id === req.params.id);
        
        if (!order) {
            return res.status(404).json({ error: 'Order not found' });
        }
        
        res.json(order);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch order' });
    }
});

app.post('/api/orders', async (req, res) => {
    try {
        const orders = await readData('orders.json');
        const newOrder = {
            id: 'SK-' + Date.now() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase(),
            ...req.body,
            status: 'pending',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        orders.unshift(newOrder);
        await writeData('orders.json', orders);
        
        res.status(201).json(newOrder);
    } catch (error) {
        res.status(500).json({ error: 'Failed to create order' });
    }
});

app.put('/api/orders/:id', async (req, res) => {
    try {
        const orders = await readData('orders.json');
        const index = orders.findIndex(o => o.id === req.params.id);
        
        if (index === -1) {
            return res.status(404).json({ error: 'Order not found' });
        }
        
        orders[index] = {
            ...orders[index],
            ...req.body,
            updatedAt: new Date().toISOString()
        };
        
        await writeData('orders.json', orders);
        res.json(orders[index]);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update order' });
    }
});

// Users API
app.get('/api/users', async (req, res) => {
    try {
        const users = await readData('users.json');
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch users' });
    }
});

app.post('/api/users/register', async (req, res) => {
    try {
        const users = await readData('users.json');
        const { email } = req.body;
        
        // Check if user already exists
        if (users.some(u => u.email === email)) {
            return res.status(400).json({ error: 'User already exists' });
        }
        
        const newUser = {
            id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
            ...req.body,
            role: 'user',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        users.push(newUser);
        await writeData('users.json', users);
        
        // Remove password from response
        const { password, ...userWithoutPassword } = newUser;
        res.status(201).json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ error: 'Failed to register user' });
    }
});

app.post('/api/users/login', async (req, res) => {
    try {
        const users = await readData('users.json');
        const { email, password } = req.body;
        
        const user = users.find(u => u.email === email && u.password === password);
        
        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }
        
        // Remove password from response
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ error: 'Failed to login' });
    }
});

// Admin authentication
app.post('/api/admin/login', async (req, res) => {
    try {
        const { username, password } = req.body;
        
        // Hardcoded admin credentials
        if (username === 'seasonkartbd' && password === 'seasonkartbd') {
            res.json({
                success: true,
                user: {
                    id: 0,
                    username: 'seasonkartbd',
                    role: 'admin',
                    name: 'Admin'
                }
            });
        } else {
            res.status(401).json({ error: 'Invalid admin credentials' });
        }
    } catch (error) {
        res.status(500).json({ error: 'Failed to login' });
    }
});

// Dashboard stats
app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const orders = await readData('orders.json');
        const products = await readData('products.json');
        const users = await readData('users.json');
        
        const totalRevenue = orders.reduce((sum, order) => sum + (order.total || 0), 0);
        const totalOrders = orders.length;
        const pendingOrders = orders.filter(order => order.status === 'pending').length;
        const totalProducts = products.length;
        const totalUsers = users.length;
        
        res.json({
            totalRevenue,
            totalOrders,
            pendingOrders,
            totalProducts,
            totalUsers
        });
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch dashboard stats' });
    }
});

// Search API
app.get('/api/search', async (req, res) => {
    try {
        const { q } = req.query;
        const products = await readData('products.json');
        
        if (!q) {
            return res.json([]);
        }
        
        const searchResults = products.filter(product =>
            product.name.toLowerCase().includes(q.toLowerCase()) ||
            product.description.toLowerCase().includes(q.toLowerCase()) ||
            product.brand.toLowerCase().includes(q.toLowerCase()) ||
            (product.tags && product.tags.some(tag => tag.toLowerCase().includes(q.toLowerCase())))
        );
        
        res.json(searchResults);
    } catch (error) {
        res.status(500).json({ error: 'Failed to search products' });
    }
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Initialize and start server
async function startServer() {
    await ensureDataDir();
    
    app.listen(PORT, () => {
        console.log(`Server running on http://localhost:${PORT}`);
        console.log('Admin credentials:');
        console.log('Username: seasonkartbd');
        console.log('Password: seasonkartbd');
    });
}

startServer();