const express = require("express");
const ejs = require("ejs");
const app = express();
const router = require('./routers/router');
const cookieParser = require('cookie-parser');
const db = require('./dataBase/db');
app.use(cookieParser());

app.use(express.static("public"));
app.use(express.urlencoded({ extended: true }));
db();
app.set("view engine", "ejs");
app.use('/', router);

app.listen(3000, () => console.log("Server started on port 3000"))