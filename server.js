const express = require("express");
const path = require("path");
const fileHandler = require("./modules/fileHandler");

const app = express();
const PORT = 8000;

app.use(express.urlencoded({ extended: true }));
app.use(express.static("public"));
app.set("view engine", "ejs");

app.get("/", async (req, res) => {
    const employees = await fileHandler.read();
    res.render("index", { employees });
});

app.get("/add", (req, res) => {
    res.render("add");
});

app.post("/add", async (req, res) => {
    let { name, department, salary } = req.body;
    salary = Number(salary);

    if (!name || salary < 0) {
        return res.send("Invalid input");
    }

    const employees = await fileHandler.read();

    const newEmployee = {
        id: Date.now(),
        name,
        department,
        salary
    };

    employees.push(newEmployee);
    await fileHandler.write(employees);

    res.redirect("/");
});

app.get("/delete/:id", async (req, res) => {
    const id = Number(req.params.id);
    let employees = await fileHandler.read();

    employees = employees.filter(emp => emp.id !== id);
    await fileHandler.write(employees);

    res.redirect("/");
});

app.get("/edit/:id", async (req, res) => {
    const id = Number(req.params.id);
    const employees = await fileHandler.read();

    const employee = employees.find(emp => emp.id === id);
    res.render("edit", { employee });
});

app.post("/edit/:id", async (req, res) => {
    const id = Number(req.params.id);
    let { name, department, salary } = req.body;
    salary = Number(salary);

    let employees = await fileHandler.read();

    employees = employees.map(emp => {
        if (emp.id === id) {
            return { id, name, department, salary };
        }
        return emp;
    });

    await fileHandler.write(employees);
    res.redirect("/");
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
