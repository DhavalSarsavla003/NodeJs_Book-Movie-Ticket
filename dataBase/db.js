const mongoose = require('mongoose');

const db = () => {
    mongoose.connect('mongodb://localhost:27017/MovieBookTicket').then(()=>{
        console.log("Database connected");
    }).catch((err)=>{
        console.log(err);
    })
}

module.exports = db;
