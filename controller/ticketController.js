const Ticket = require("../model/tiketModel");

exports.index = async (req, res) => {
  let tickets;
  if (req.query.keyword) {
    tickets = await Ticket.find(req.query.keyword);
  } else {
    tickets = await Ticket.getAll();
  }

  res.render("index", { tickets });
};
exports.showAdd = async (req, res) => {
  const product = {
    eventName: "",
    image: "",
    price: 0,
    quantity: 0,
  };
  res.render("ticket-form", {
    title: "ADD ticket",
    action: "/add",
    product: product,
  });
};
exports.showUpdate = async (req, res) => {
  const product = await Ticket.findById(req.params.id);
  res.render("ticket-form", {
    title: "Update",
    action: "/edit/" + req.params.id,
    product: product,
  });
};

exports.update = async (req, res) => {
  const product = {
    id: req.body.id,
    eventName: req.body.eventName,
    image: req.file.location,
    price: req.body.price,
    quantity: req.body.quantity,
  };
  await Ticket.update(product);
  res.redirect("/");
};
exports.create = async (req, res) => {
  const product = {
    eventName: req.body.eventName,
    image: req.file.location,
    price: req.body.price,
    quantity: req.body.quantity,
  };
  await Ticket.create(product);
  res.redirect("/");
};
exports.delete = async (req, res) => {
  await Ticket.delete(req.params.id);
  res.redirect("/");
};
