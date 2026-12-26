
const bcrypt = require("bcryptjs");
const readline = require("node:readline");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.question("Enter your admin password: ", async (password) => {
  if (password.length < 12) {
    console.log("Please use at least 12 characters.");
    rl.close();
    return;
  }

  const hash = await bcrypt.hash(password, 12);

  console.log("\nYour password hash is:");
  console.log(hash);

  console.log("\nCopy this hash into .env.local");

  rl.close();
});
