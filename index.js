import express from "express";
import bodyParser from "body-parser";
import pg from "pg";
import dotenv from "dotenv";

const app = express();
const port = 3000;

dotenv.config();
const db = new pg.Client({
  user: process.env.DB_USER,
  host:process.env.DB_HOST,
  database:process.env.DB_NAME,
  password: process.env.DB_PASSWORD,
  port: process.env.DB_PORT,
});
db.connect();

app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static("public"));

let items = [
  { id: 1, title: "Buy milk" },
  { id: 2, title: "Finish homework" },
];

app.get("/", async (req, res) => {
  try {
    const todayItems = await db.query("SELECT * FROM items WHERE category = 'Today' ORDER BY id ASC");
    const weeklyItems = await db.query("SELECT * FROM items WHERE category = 'Weekly' ORDER BY id ASC");
    const monthlyItems = await db.query("SELECT * FROM items WHERE category = 'Monthly' ORDER BY id ASC");

    res.render("index.ejs", {
      todayItems: todayItems.rows,
      weeklyItems: weeklyItems.rows,
      monthlyItems: monthlyItems.rows,
    });
  } catch (err) {
    console.log(err);
  }
});


app.post("/add", async (req, res) => {
  const item = req.body.newItem;
  const category = req.body.category || "Today";

  try {
    await db.query("INSERT INTO items (title, category) VALUES ($1, $2)", [item, category]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});


app.post("/edit", async (req, res) => {
  const item = req.body.updatedItemTitle;
  const id = req.body.updatedItemId;

  try {
    await db.query("UPDATE items SET title = ($1) WHERE id = $2", [item, id]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});

app.post("/delete", async (req, res) => {
  const id = req.body.deleteItemId;
  try {
    await db.query("DELETE FROM items WHERE id = $1", [id]);
    res.redirect("/");
  } catch (err) {
    console.log(err);
  }
});

app.listen(port, () => {
console.log(`Server is running on http://localhost:${port}`);
});
