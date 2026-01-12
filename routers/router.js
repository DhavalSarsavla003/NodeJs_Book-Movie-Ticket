const express = require('express');
const router = express.Router();



const { userSide, userMovie, bookTicket } = require('../controllers/userSideController/userController');

const { defaultRoute, movieDetails, addMoviePage, addMovie, movieEditPage, movieEdited, movieDelete, addTheaterPage, addTheater, addShowPage, addShow, addScreenPage, addScreen, bookedTicketsPage } = require('../controllers/adminSideController/AdminIndexControllers');
const { loginPage, registerPage, forgetPasswordPage, submitRegisterPage, loginSubmitPage } = require('../controllers/authentication/authController');
const { authMidleware, IsUser } = require('../midleware/authMidleware');
const { logout } = require('../controllers/authentication/authController');



// USER AREA
router.get('/', authMidleware, userSide)
router.get('/userMovie/:id', authMidleware, userMovie)
router.post('/bookTicket', authMidleware, bookTicket)
router.post('/bookTicket', authMidleware, bookTicket)


// ADMIN AREA
router.get('/admin', authMidleware, defaultRoute);
router.get('/admin/booked-tickets', authMidleware, bookedTicketsPage);

router.get('/movie/:id', authMidleware, movieDetails);
router.get('/add-movie', authMidleware, addMoviePage);
router.post('/add-movie', authMidleware, addMovie);
router.get('/add-theater', authMidleware, addTheaterPage);
router.post('/add-theater', authMidleware, addTheater);

router.get('/add-show', authMidleware, addShowPage);
router.post('/add-show', authMidleware, addShow);

router.get('/add-screen', authMidleware, addScreenPage);
router.post('/add-screen', authMidleware, addScreen);
router.get('/movieEdit/:id', authMidleware, movieEditPage);
router.post('/addMovieEdited/:id', authMidleware, movieEdited);
router.get('/movieDelete/:id', authMidleware, movieDelete);



// AUTHENTICATION AREA
router.get('/login', IsUser, loginPage);
router.post('/submitLoginPage', loginSubmitPage);
router.get('/register', IsUser, registerPage);
router.post('/submitRegisterPage', submitRegisterPage);
router.get('/forget-password', forgetPasswordPage);
router.get('/logout', logout);


module.exports = router;