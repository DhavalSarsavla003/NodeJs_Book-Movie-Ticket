const bcrypt = require('bcrypt');
const userModel = require('../../model/userModel/userModel');

const loginPage = async (req, res) => {
    res.render('pages/login')
}

const loginSubmitPage = async (req, res) => {
    try {
        const allUser = await userModel.findOne({ email: req.body.email });
        if (!allUser) {
            console.log("User not found");
            return res.redirect('/login');
        }
        const isMatch = await bcrypt.compare(req.body.password, allUser.password);
        if (isMatch) {
            res.cookie('user', allUser._id);
            res.redirect('/');
        } else {
            console.log("Password not match");
            res.redirect('/login');
        }
    } catch (error) {
        console.log(error);
        res.redirect('/login');
    }
}

const registerPage = (req, res) => {
    res.render('pages/register')
}

const forgetPasswordPage = (req, res) => {
    res.render('pages/forgetPassword')
}

const submitRegisterPage = async (req, res) => {
    try {
        if (req.body.password === req.body.confirmPassword) {
            const hashedPassword = await bcrypt.hash(req.body.password, 10);
            req.body.password = hashedPassword;
            const userInstance = new userModel(req.body);
            await userInstance.save();
            res.redirect('/login');
        } else {
            console.log("Password not match");
            res.redirect('/register');
        }

    } catch (error) {
        console.log(error);
        res.redirect('/register');
    }
}

const logout = (req, res) => {
    res.clearCookie('user');
    res.redirect('/login');
}
module.exports = {
    loginPage, registerPage, forgetPasswordPage, submitRegisterPage, loginSubmitPage, logout
}
