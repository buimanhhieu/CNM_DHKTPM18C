const { randomUUID } = require("crypto");
const ddb = require("../services/dynamodb");
const { uploadImage } = require("../services/s3");

const {
  ScanCommand,
  PutCommand,
  GetCommand,
  UpdateCommand,
  DeleteCommand
} = require("@aws-sdk/lib-dynamodb");

const TABLE_NAME = "Products";

/* READ */
exports.list = async (req, res) => {
  const data = await ddb.send(new ScanCommand({
    TableName: TABLE_NAME
  }));
  res.render("products/list", { products: data.Items });
};

/* CREATE */
exports.add = async (req, res) => {
  if (req.method === "GET") {
    return res.render("products/add");
  }

  const imageUrl = await uploadImage(req.file);

  await ddb.send(new PutCommand({
    TableName: TABLE_NAME,
    Item: {
      id: randomUUID(),
      name: req.body.name,
      price: Number(req.body.price),
      quantity: Number(req.body.quantity),
      url_image: imageUrl
    }
  }));

  res.redirect("/");
};

/* UPDATE */
exports.edit = async (req, res) => {
  const id = req.params.id;

  if (req.method === "GET") {
    const data = await ddb.send(new GetCommand({
      TableName: TABLE_NAME,
      Key: { id }
    }));
    return res.render("products/edit", { product: data.Item });
  }

  await ddb.send(new UpdateCommand({
    TableName: TABLE_NAME,
    Key: { id },
    UpdateExpression: "set #n=:n, price=:p, quantity=:q",
    ExpressionAttributeNames: { "#n": "name" },
    ExpressionAttributeValues: {
      ":n": req.body.name,
      ":p": Number(req.body.price),
      ":q": Number(req.body.quantity)
    }
  }));

  res.redirect("/");
};

/* DELETE */
exports.remove = async (req, res) => {
  await ddb.send(new DeleteCommand({
    TableName: TABLE_NAME,
    Key: { id: req.params.id }
  }));
  res.redirect("/");
};

