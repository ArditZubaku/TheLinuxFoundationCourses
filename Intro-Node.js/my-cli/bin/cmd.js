#!/usr/bin/env node

import got from 'got'

import {Command} from "commander";

const API = "http://localhost:3000";

// Log the usage of the command to the console
const usage = (msg = "Back office for My App") => {
  console.log(`\n${msg}\n`);
};

// Create a new Command Program
const program = new Command();
// Create a new Program
program
  .name("my-cli") // Set the name of the program
  .description("Back office for My App") // Set the description
  .version("1.0.0"); // Set the version

// Create a command for adding a new order
program
  // Set the command name
  .command("update")
  // Set the argument ID to be required
  .argument("<ID>", "Order ID")
  // Set the argument AMOUNT to be required
  .argument("<AMOUNT>", "Order Amount")
  .argument("[OPTIONAL]", "Test optional field")
  // Set the action to be executed when the command is run
  .action(async (id,amount, _optional) => await updateItem(id,amount));

// Parse the arguments from process.argv
program.parse();

// Get the arguments from the command line
// The process.argv property holds an array of strings. The first element in the process.argv array contains the full path to the currently executing node binary. The second element in the process.argv array contains the full path to the file that has been executed with node (in this case the cmd.js file). Neither of these are important to us, so we use process.argv.slice(2) to create a new array (argv) that has the first two elements of the process.argv array chopped off.
//const argv = process.argv.slice(2);
// If there are no arguments, show the usage and exit
//if (argv.length < 2) {
  //usage();
  // Any non-zero code is a non-successful exit.
  //process.exit(1);
//}


// Deconstruct the arguments into variables
//const [argID, argAmount] = argv;

// Check if the Amount is a number
//const amount = parseInt(argAmount);
// If the amount is not a number, show the usage and exit
//if (isNaN(amount)) {
  //usage("Error: <AMOUNT> must be a number");
  //process.exit(1);
//}

// Update the order with the given ID
async function updateItem(id,amount) {
  usage(`Updating order ${id} with amount ${amount}`)
  try {
    if (isNaN(+amount)) {
      usage("Error: <AMOUNT> must be a number");
      process.exit(1);
    }
    // Use GOT to make a POST request to the API
    await got.post(`${API}/orders/${id}`, {
      json: { amount: +amount },
    });
    // Log the result to the console
    usage(`Order ${id} updated with amount ${amount}`);
  } catch (err) {
    // If there is an error, log it to the console and exit
    console.error(err.message);
    process.exit(1);
  }
}
