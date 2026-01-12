const movieModel = require('../../model/movieModel/movieModel');
const userModel = require('../../model/userModel/userModel');
const ticketModel = require('../../model/ticketModel/ticketModel')
const showModel = require('../../model/showModel/showModel');
const nodemailer = require('nodemailer');

const bookedTickets = async (req, res) => {
    try {
        const user = await userModel.findById(req.cookies.user);
        const tickets = await ticketModel.find({ user: user._id }).sort({ createdAt: -1 }).populate({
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
        });

        res.render('pages/BookedTicket', { tickets, user });
    } catch (error) {
        console.log("Error loading booked tickets:", error);
        res.redirect('/');
    }
}

const userSide = async (req, res) => {
    const allMovie = await movieModel.find();
    const user = await userModel.findById(req.cookies.user);
    res.render('userSideIndex', { allMovie, user });
}

const userMovie = async (req, res) => {
    try {
        const movie = await movieModel.findById(req.params.id);
        const shows = await showModel.find({ movie: req.params.id }).populate({
            path: 'screenId',
            populate: {
                path: 'theater'
            }
        });
        const showIds = shows.map(show => show._id);
        const tickets = await ticketModel.find({ showId: { $in: showIds } }).populate({
            path: 'showId',
            populate: {
                path: 'screenId',
                populate: {
                    path: 'theater'
                }
            }
        });

        const bookedSeatsMap = {};

        tickets.forEach(ticket => {
            if (ticket.showId && ticket.showId.screenId && ticket.showId.screenId.theater) {
                const tId = ticket.showId.screenId.theater._id.toString();
                if (!bookedSeatsMap[tId]) {
                    bookedSeatsMap[tId] = [];
                }
                bookedSeatsMap[tId] = bookedSeatsMap[tId].concat(ticket.selectedSeats);
            }
        });

        res.render('pages/userMovieDetail', {
            movie,
            shows,
            bookedSeatsMap: JSON.stringify(bookedSeatsMap)
        });
    } catch (error) {
        console.log("Error loading movie details:", error);
        res.redirect('/');
    }
}

const bookTicket = async (req, res) => {
    try {
        const { selectedSeats, moviePrice, movieId, showId } = req.body;

        const seatsArray = selectedSeats.split(',') || [];
        if (seatsArray.length === 0 || (seatsArray.length === 1 && seatsArray[0] === '')) {
            console.log("No seats selected");
            return res.redirect('/');
        }

        const user = await userModel.findById(req.cookies.user);
        const movie = await movieModel.findById(movieId);
        const show = await showModel.findById(showId).populate({
            path: 'screenId',
            populate: {
                path: 'theater'
            }
        });
        const theater = show && show.screenId ? show.screenId.theater : null;

        if (!theater) {
            console.log("Theater not found for show");
            return res.redirect('/');
        }

        const totalPrice = seatsArray.length * parseFloat(moviePrice);

        const ticket = new ticketModel({
            user: user._id,
            showId: show._id,
            selectedSeats: seatsArray,
            totalPrice: totalPrice
        })

        await ticket.save();

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: 'sarsavadhaval003@gmail.com',
                pass: 'iheukfjsiojtpmqf'
            }
        });

        const mailOptions = {
            from: 'sarsavadhaval003@gmail.com',
            to: user.email,
            subject: 'Movie Booking Confirmation',
            html: `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; background-color: #f8f9fa; border-radius: 16px; overflow: hidden; border: 1px solid #e9ecef;">
                
                <!-- Header with Poster Background Effect -->
                <div style="background-color: #1a1a1a; padding: 40px 20px; text-align: center; color: white;">
                    <h2 style="margin: 0; font-weight: 800; letter-spacing: 1px; color: #ff3e3e;">BOOKING CONFIRMED</h2>
                    <p style="margin: 10px 0 0 0; color: #aaaaaa; font-size: 14px;">Your ticket is ready!</p>
                </div>

                <!-- Movie Poster & Main Info -->
                <div style="background-color: white; padding: 30px; text-align: center;">
                    <img src="${movie.img}" alt="${movie.title}" style="width: 150px; border-radius: 12px; box-shadow: 0 8px 20px rgba(0,0,0,0.2); margin-top: -80px; border: 4px solid white;">
                    <h1 style="margin: 20px 0 10px 0; color: #333; font-size: 24px;">${movie.title}</h1>
                    <div style="display: inline-block; background-color: #f1f3f5; padding: 6px 12px; border-radius: 20px; color: #666; font-size: 12px; font-weight: 600;">
                        ${movie.genre} | ${movie.duration}
                    </div>
                    <div style="margin-top: 15px; font-size: 14px; color: #555;">
                        <p style="margin: 0; font-weight: bold;">${theater.name}</p>
                        <p style="margin: 5px 0 0 0;">${show.screen} | ${show.time} | ${new Date(show.date).toLocaleDateString()}</p>
                    </div>
                </div>

                <!-- Ticket Details -->
                <div style="padding: 0 30px 40px 30px;">
                    <table style="width: 100%; border-collapse: separate; border-spacing: 0 10px;">
                        <tr>
                            <td style="padding: 15px; background-color: #f8f9fa; border-radius: 12px; width: 48%;">
                                <div style="font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Customer</div>
                                <div style="font-weight: 600; color: #333;">${user.name}</div>
                            </td>
                            <td style="width: 4%;"></td>
                            <td style="padding: 15px; background-color: #f8f9fa; border-radius: 12px; width: 48%;">
                                <div style="font-size: 12px; color: #888; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Seats</div>
                                <div style="font-weight: 600; color: #333; word-break: break-all;">${selectedSeats}</div>
                            </td>
                        </tr>
                        <tr>
                            <td colspan="3" style="padding: 20px; background-color: #1a1a1a; border-radius: 12px; color: white; text-align: center;">
                                <div style="font-size: 12px; color: #aaaaaa; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 5px;">Total Amount Paid</div>
                                <div style="font-size: 28px; font-weight: 800; color: #4ade80;">₹${totalPrice}</div>
                            </td>
                        </tr>
                    </table>
                </div>

                <!-- Footer -->
                <div style="background-color: #f1f3f5; padding: 20px; text-align: center; font-size: 12px; color: #888;">
                    <p style="margin: 0;">Enjoy the show at <strong>Cinema.</strong></p>
                    <p style="margin: 5px 0 0 0;">Please show this email at the entrance.</p>
                </div>
            </div>
            `
        };

        transporter.sendMail(mailOptions, (error, info) => {
            if (error) {
                console.log(error);
            }
        });
        res.redirect('/');
    } catch (error) {
        console.log(error);
        res.send("Error booking ticket");
    }
}



module.exports = { userSide, userMovie, bookTicket, bookedTickets };