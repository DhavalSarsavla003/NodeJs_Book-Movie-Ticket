const authMidleware = (req, res, next) => {
    if(!req.cookies.user){
        return res.redirect('/login');
    }
    next();
}
const IsUser = (req,res,next)=>{
    if(req.cookies.user){
        return res.redirect('/');
    }
    next();
}

module.exports = {authMidleware,IsUser};