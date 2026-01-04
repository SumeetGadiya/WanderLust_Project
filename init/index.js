const express = require("express");
const mongoose = require("mongoose");
const initData = require("./data.js");
const Listing = require("../models/listing.js");
const app = express();

main().then(() => {
    console.log("Connected to DB successfully");
}).catch((err) => {
    console.log(err);
})

async function main() {
    mongoose.connect("mongodb://127.0.0.1:27017/wanderlust");
}

const initDB = async function(){
    await Listing.deleteMany({});
    initData.data = initData.data.map((obj) => ({...obj, owner: "693bff8cc681b18d746a68fa"}));
    // Arrow function with no function body --> implicit return
    // Without (), JavaScript interprets { ...obj, owner: "id" } as a function body, not an object literal
    // The parentheses force JavaScript to treat it as an object literal expression
    // We can this as well:
    // initData.data = initData.data.map((obj) => {
    //     return {...obj, owner: "693bff8cc681b18d746a68fa"}
    // });
    await Listing.insertMany(initData.data);
    console.log("Data was initialized");
};

initDB();