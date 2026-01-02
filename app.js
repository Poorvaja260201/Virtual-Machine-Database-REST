const express = require('express');
const bodyParser = require('body-parser');
const sql = require('mssql');
require('dotenv').config();

const app = express();

// Configure body-parser middleware
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

// SQL Server configuration
const config = {
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    server: process.env.DB_SERVER,
    database: process.env.DB_DATABASE,
    options: {
        encrypt: true, // For Azure SQL Database
        trustServerCertificate: false // Change to true for local dev / self-signed certs
    }
};

// Endpoint to retrieve all Product
app.get('/Product', async (req, res) => {
    try {
        await sql.connect(config);
        const result = await sql.query`SELECT * FROM Product`;
        res.json(result.recordset);
    } catch (err) {
        console.error('Error retrieving Product:', err);
        res.status(500).json({ error: 'Internal server error' });
    } finally {

        await sql.close();
    }
});

// Endpoint to retrieve a single product by ID
app.get('/Product/:name', async (req, res) => {
    try {
        const name = req.params.name;
        await sql.connect(config);
        const result = await sql.query`SELECT * FROM Product WHERE name = ${name}`;
        if (result.recordset.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json(result.recordset[0]);
    } catch (err) {
        console.error('Error retrieving product:', err);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        await sql.close();
    }
});

// Create a new product
app.post('/Product', async (req, res) => {
  try {
    const { name, price, quantity } = req.body;
    await sql.connect(config);
    const result = await sql.query`INSERT INTO Product (name, price, quantity) VALUES (${name}, ${price}, ${quantity})`;
    res.status(201).json({ message: 'Product created successfully' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'An error occurred' });
  }
});

// Endpoint to update a product by name, price, and quantity
app.put('/Product', async (req, res) => {
    try {
        const { name, price, quantity } = req.body;
        if (!name || !price || !quantity) {
            return res.status(400).json({ error: 'Name, price, and quantity are required' });
        }
        await sql.connect(config);
        await sql.query`UPDATE Product SET price = ${price}, quantity = ${quantity} WHERE name = ${name}`;
        res.send('Product updated successfully');
    } catch (err) {
        console.error('Error updating product:', err);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        await sql.close();
    }
});

// Endpoint to delete a product by name
app.delete('/Product/:name', async (req, res) => {
    try {
        const name = req.params.name;
        await sql.connect(config);
        await sql.query`DELETE FROM Product WHERE name = ${name}`;
        res.send('Product deleted successfully');
    } catch (err) {
        console.error('Error deleting product:', err);
        res.status(500).json({ error: 'Internal server error' });
    } finally {
        await sql.close();
    }
});

// Start the server
app.listen(3000, () => {
    console.log(`Server is running on port 3000`);
});