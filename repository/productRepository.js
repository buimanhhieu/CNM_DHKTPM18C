const { ScanCommand, PutCommand, GetCommand, DeleteCommand, UpdateCommand } = require("@aws-sdk/lib-dynamodb");
const db = require("../config/dynamodb");

const TABLE_NAME = "Products";

const getAllProducts = async () => {
    const params = {
        TableName: TABLE_NAME
    };
    try {
        const { Items } = await db.send(new ScanCommand(params));
        return Items;
    } catch (error) {
        console.error("Error getting all products:", error);
        throw error;
    }
};

const getProductById = async (id) => {
    const params = {
        TableName: TABLE_NAME,
        Key: { id }
    };
    try {
        const { Item } = await db.send(new GetCommand(params));
        return Item;
    } catch (error) {
        console.error("Error getting product by id:", error);
        throw error;
    }
};

const createProduct = async (product) => {
    const params = {
        TableName: TABLE_NAME,
        Item: product
    };
    try {
        await db.send(new PutCommand(params));
        return product;
    } catch (error) {
        console.error("Error creating product:", error);
        throw error;
    }
};

const updateProduct = async (id, product) => {
    const params = {
        TableName: TABLE_NAME,
        Item: { ...product, id }
    };
    try {
        await db.send(new PutCommand(params));
        return product;
    } catch (error) {
        console.error("Error updating product:", error);
        throw error;
    }
};

const deleteProduct = async (id) => {
    const params = {
        TableName: TABLE_NAME,
        Key: { id }
    };
    try {
        await db.send(new DeleteCommand(params));
    } catch (error) {
        console.error("Error deleting product:", error);
        throw error;
    }
};

const searchProductsByName = async (name) => {
    const params = {
        TableName: TABLE_NAME,
        FilterExpression: "contains(#name, :name)",
        ExpressionAttributeNames: {
            "#name": "name"
        },
        ExpressionAttributeValues: {
            ":name": name
        }
    };
    try {
        const { Items } = await db.send(new ScanCommand(params));
        return Items;
    } catch (error) {
        console.error("Error searching products:", error);
        throw error;
    }
};

module.exports = {
    getAllProducts,
    getProductById,
    createProduct,
    updateProduct,
    deleteProduct,
    searchProductsByName
};
