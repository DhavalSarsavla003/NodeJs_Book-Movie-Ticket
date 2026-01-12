const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    theater: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Theater',
        required: true
    },
    screenType: {
        type: String,
        default: 'Standard'
    },
    capacity: {
        type: Number,
        required: true
    }
});

const Screen = mongoose.model('Screen', screenSchema);
module.exports = Screen;
