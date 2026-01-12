const mongoose = require("mongoose");

const ticketSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Users",
        required: true
    },
    showId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Show",
        required: true
    },
    selectedSeats: {
        type: [String],
        required: true
    },
    totalPrice: {
        type: Number,
        required: true
    }
});

const Ticket = mongoose.model("Ticket", ticketSchema);

module.exports = Ticket;