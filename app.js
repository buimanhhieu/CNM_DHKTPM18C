const express = require("express");
const path = require("path");
const productRoutes = require("./routes/productRoutes");
const { CreateTableCommand, ListTablesCommand } = require("@aws-sdk/client-dynamodb");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 3000;


app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");


app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, "public")));


app.use("/products", productRoutes);


app.get("/", (req, res) => {
    res.redirect("/products");
});


const initDynamoDB = async () => {
    const client = new DynamoDBClient({
        region: process.env.AWS_REGION,
        endpoint: process.env.DYNAMODB_ENDPOINT,
        credentials: {
            accessKeyId: process.env.AWS_ACCESS_KEY_ID,
            secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
        }
    });

    try {
        const { TableNames } = await client.send(new ListTablesCommand({}));
        if (!TableNames.includes("Products")) {
            console.log("Creating Products table...");
            await client.send(new CreateTableCommand({
                TableName: "Products",
                KeySchema: [{ AttributeName: "id", KeyType: "HASH" }],
                AttributeDefinitions: [{ AttributeName: "id", AttributeType: "S" }],
                ProvisionedThroughput: { ReadCapacityUnits: 5, WriteCapacityUnits: 5 }
            }));
            console.log("Products table created.");
        } else {
            console.log("Products table already exists.");
        }
    } catch (error) {
        console.error("Error initializing DynamoDB:", error);
    }
};

app.listen(PORT, async () => {
    console.log(`Server running at http://localhost:${PORT}/products`);
    await initDynamoDB();
});
