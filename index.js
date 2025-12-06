import express from "express";
import fs from "fs/promises"; // Import the File System module
import path from "path";

const app = express();
const DATA_FILE = "tasks.json"; // The file where we will save data

// --- 1. SETTINGS & MIDDLEWARE ---
app.set("view engine", "ejs");
app.use(express.urlencoded({ extended: true }));

// --- 2. FILE SYSTEM HELPER FUNCTIONS ---

// Function to read data from the file
async function readTasks() {
  try {
    const data = await fs.readFile(DATA_FILE, "utf-8");
    return JSON.parse(data); // Convert text string back to JavaScript Array
  } catch (error) {
    // If file doesn't exist (first run), return an empty array
    return [];
  }
}

// Function to save data to the file
async function writeTasks(tasks) {
  // Convert JavaScript Array to text string (formatted with 2 spaces for readability)
  await fs.writeFile(DATA_FILE, JSON.stringify(tasks, null, 2));
}

// --- 3. ROUTES ---

// GET: Render page with tasks from FILE
app.get("/", async (req, res) => {
  const tasks = await readTasks(); // Read from file
  res.render("index", { 
    pageTitle: "My File-System Todo", 
    tasks: tasks 
  });
});

// POST: Add new task to FILE
app.post("/add", async (req, res) => {
  const newTask = req.body.taskInput;
  
  if (newTask) {
    const tasks = await readTasks(); // 1. Get current list
    tasks.push(newTask);             // 2. Add new item
    await writeTasks(tasks);         // 3. Save back to file
  }
  
  res.redirect("/");
});

// POST: Delete task from FILE
app.post("/delete", async (req, res) => {
    const taskToDelete = req.body.taskName;
    
    let tasks = await readTasks();   // 1. Get current list
    
    // 2. Filter out the item
    tasks = tasks.filter(task => task !== taskToDelete);
    
    await writeTasks(tasks);         // 3. Save updated list to file
    
    res.redirect("/");
});

// Start Server
app.listen(3000, () => {
  console.log(`Server running on http://localhost:3000`);
});