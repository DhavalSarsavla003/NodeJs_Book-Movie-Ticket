const mongoose=require('mongoose');
const movieSchema = mongoose.Schema({
    title: String,
    genre: String,
    rating: Number,
    duration: String,
    img: String,
    backdrop: String,
    description: String,
    cast: [String],
    price: Number
},{
    timestamps:true,
})

module.exports = mongoose.model('Movies', movieSchema);