const {
  GetCommand,
  PutCommand,
  ScanCommand,
  DeleteCommand,
  UpdateCommand,
} = require("@aws-sdk/lib-dynamodb");
const { v4: uuidv4 } = require("uuid");
const { dynamodb } = require("../config/aws");
const { s3 } = require("../config/aws");
const { DeleteObjectCommand } = require("@aws-sdk/client-s3");
const tableName = "tickets";

exports.getAll = async () => {
  const data = await dynamodb.send(
    new ScanCommand({
      TableName: tableName,
    }),
  );
  return data.Items;
};
exports.find = async (keyword) => {
  const data = await dynamodb.send(
    new ScanCommand({
      TableName: tableName,
      FilterExpression: "contains(eventName, :keyword)",
      ExpressionAttributeValues: {
        ":keyword": keyword,
      },
    }),
  );
  return data.Items;
};
exports.create = async (ticket) => {
  await dynamodb.send(
    new PutCommand({
      TableName: tableName,
      Item: {
        id: uuidv4(),
        eventName: ticket.eventName,
        image: ticket.image,
        price: ticket.price,
        quantity: ticket.quantity,
      },
    }),
  );
};
exports.findById = async (id) => {
  const data = await dynamodb.send(
    new GetCommand({
      TableName: tableName,
      Key: { id },
    }),
  );
  return data.Item;
};
exports.deleteImage = async (url) => {
  const fileKey = decodeURIComponent(url.split("/").pop());
  await s3.send(
    new DeleteObjectCommand({
      Bucket: "product-images-s3-cnm",
      Key: fileKey,
    }),
  );
};
exports.delete = async (id) => {
  const ticket = await this.findById(id);
  await deleteImage(ticket.image);
  await dynamodb.send(
    new DeleteCommand({
      TableName: tableName,
      Key: { id },
    }),
  );
};
exports.update = async (ticket) => {
  await dynamodb.send(
    new UpdateCommand({
      TableName: tableName,
      Key: { id: ticket.id },
      UpdateExpression: "set eventName=:n, price=:p, image=:i, quantity=:q",
      ExpressionAttributeValues: {
        ":n": ticket.eventName,
        ":p": ticket.price,
        ":i": ticket.image,
        ":q": ticket.quantity,
      },
    }),
  );
};
