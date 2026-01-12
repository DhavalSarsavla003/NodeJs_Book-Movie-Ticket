const movieModel = require('../../model/movieModel/movieModel');
const userModel = require('../../model/userModel/userModel');
const theaterModel = require('../../model/theaterModel/theaterModel');
const showModel = require('../../model/showModel/showModel');
const screenModel = require('../../model/screenModel/screenModel');
const ticketModel = require('../../model/ticketModel/ticketModel');

const defaultRoute = async (req, res) => {
    const movies = await movieModel.find();
    res.render('adminSideIndex', { movies });
}

const movieDetails = async (req, res) => {
    try {
        const movie = await movieModel.findById(req.params.id);
        if (!movie) {
            return res.status(404).send('Movie not found');
        }
        res.render('pages/movieDetails', { movie });
    } catch (err) {
        console.log(err);
        return res.status(404).send('Movie not found');
    }
}

const addMoviePage = (req, res) => {
    res.render('pages/addMovie');
}

const addMovie = async (req, res) => {
    const { title, genre, rating, duration, img, backdrop, description, cast, price } = req.body;

    const newMovie = {
        title,
        genre,
        rating: parseFloat(rating),
        duration,
        img,
        backdrop,
        description,
        cast: cast.split(',').map(c => c.trim()),
        price: parseFloat(price)
    };

    const Movies = new movieModel(newMovie);
    await Movies.save();
    res.redirect('/');
}

const addTheaterPage = (req, res) => {
    res.render('pages/addTheater');
}

const addTheater = async (req, res) => {
    const { name, location } = req.body;
    const newTheater = new theaterModel({
        name,
        location
    });
    await newTheater.save();
    res.redirect('/');
}

const addShowPage = async (req, res) => {
    const movies = await movieModel.find();
    const theaters = await theaterModel.find();
    const screens = await screenModel.find();
    // Check if movieId is passed in query string (e.g. /add-show?movieId=123)
    const selectedMovieId = req.query.movieId || null;
    res.render('pages/addShow', { movies, theaters, selectedMovieId ,screens});

}

const addShow = async (req, res) => {
    const { movieId, theaterId, date, time, screen } = req.body;
    const theaterScreen = await screenModel.findOne({ theater: theaterId });


    if (!theaterScreen) {
        console.log("No screen found for theater");
        return res.redirect('/admin');
    }

    const newShow = new showModel({
        movie: movieId,
        screenId: theaterScreen._id,
        date,
        time,
        screen,
    });
    await newShow.save();
    res.redirect('/admin');
}

const addScreenPage = async (req, res) => {
    const theaters = await theaterModel.find();
    res.render('pages/addScreen', { theaters });
}

const addScreen = async (req, res) => {
    const { theaterId, name, screenType, capacity } = req.body;
    const newScreen = new screenModel({
        theater: theaterId,
        name,
        screenType,
        capacity: parseInt(capacity)
    });
    await newScreen.save();
    res.redirect('/admin');
}

const movieEditPage = async (req, res) => {
    const movie = await movieModel.findById(req.params.id);
    res.render('pages/editMovie', { movie });
}

const movieEdited = async (req, res) => {
    const { title, genre, rating, duration, img, backdrop, description, cast, price } = req.body;
    await movieModel.findByIdAndUpdate(req.params.id, {
        title,
        genre,
        rating: parseFloat(rating),
        duration,
        img,
        backdrop,
        description,
        cast: cast.split(',').map(c => c.trim()),
        price: parseFloat(price),
    });
    res.redirect('/');
}

const movieDelete = async (req, res) => {
    await movieModel.findByIdAndDelete(req.params.id);
    res.redirect('/');
    res.redirect('/');
}

const bookedTicketsPage = async (req, res) => {
    try {
        const tickets = await ticketModel.find().populate('user').populate({
            path: 'showId',
            populate: [
                {
                    path: 'screenId',
                    populate: {
                        path: 'theater'
                    }
                },
                {
                    path: 'movie'
                }
            ]
        }).sort({ createdAt: -1 });

        res.render('pages/adminBookedTickets', { tickets });
    } catch (error) {
        console.log("Error finding booked tickets", error);
        res.redirect('/admin');
    }
}

module.exports = {
    defaultRoute,
    movieDetails,
    addMoviePage,
    addMovie,
    movieEditPage,
    movieEdited,
    movieDelete,
    addTheaterPage,
    addTheater,
    addShowPage,
    addShow,
    addScreenPage,
    addScreen,
    bookedTicketsPage
};